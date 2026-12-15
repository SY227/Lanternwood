import Foundation
#if canImport(FoundationNetworking)
import FoundationNetworking
#endif

#if canImport(WebKit) && canImport(UIKit)
import WebKit

@MainActor
final class LumisMessageBridge:NSObject,WKScriptMessageHandlerWithReply {
    weak var owner:LumisGameViewController?
    func userContentController(_ userContentController:WKUserContentController,didReceive message:WKScriptMessage,replyHandler:@escaping (Any?,String?)->Void) {
        guard let owner,owner.trusts(message),let value=message.body as? [String:Any],let type=value["type"] as? String else {
            replyHandler(nil,"Not an app request.");return
        }
        switch type {
        case "playOfflineNarration":
            guard let src=value["src"] as? String,let requestID=value["requestID"] as? String,
                  !requestID.isEmpty,requestID.utf8.count<=80 else { replyHandler(nil,"Invalid narration request.");return }
            owner.playOfflineNarration(src:src,requestID:requestID,reply:replyHandler)
        case "stopOfflineNarration":
            guard let requestID=value["requestID"] as? String else { replyHandler(nil,"Invalid narration request.");return }
            owner.stopOfflineNarration(requestID:requestID);replyHandler(["ok":true],nil)
        case "countsStatus":
            replyHandler(owner.playCounts.status,nil)
        case "countsConsent":
            guard owner.canPresentParentTools, let enabled = value["enabled"] as? Bool else {
                replyHandler(nil,"Open this from Grown-ups."); return
            }
            do {
                try owner.playCounts.setConsent(enabled)
                replyHandler(owner.playCounts.status,nil)
            } catch { replyHandler(nil,"Could not save this setting. Please try again.") }
        case "countsMark":
            guard let metric = value["metric"] as? String, metric.utf8.count <= 40 else {
                replyHandler(nil,"Invalid checkpoint."); return
            }
            owner.playCounts.mark(metric)
            replyHandler(["ok":true],nil)
        case "countsReset":
            guard let restored = value["restored"] as? Bool else {
                replyHandler(nil,"Invalid journey state."); return
            }
            owner.playCounts.closeAdventure(restored: restored)
            replyHandler(["ok":true],nil)
        case "ready": owner.gameReady();replyHandler(["ok":true],nil)
        case "save":
            guard let snapshot=value["snapshot"] as? [String:String],let seq=value["sequence"] as? Int,seq>=0 else { replyHandler(nil,"Invalid save.");return }
            do { try owner.vault.save(snapshot,sequence:seq);replyHandler(["ok":true],nil) }
            catch { replyHandler(nil,"Saving is unavailable. Export progress before closing.") }
        case "presentation":
            guard let screen=value["screen"] as? String,["home","map","mission","reward","opening","finale","parents"].contains(screen) else { replyHandler(nil,"Invalid view.");return }
            owner.gameScreen=screen;owner.gamePaused=value["paused"] as? Bool ?? false
            owner.updateIdleTimer();replyHandler(["ok":true],nil)
        case "http": owner.proxy.request(value) { replyHandler($0,nil) }
        case "cancelHTTP": if let id=value["requestID"] as? String { owner.proxy.cancel(id) };replyHandler(["ok":true],nil)
        case "haptic": owner.haptic(value["kind"] as? String ?? "selection");replyHandler(["ok":true],nil)
        case "export":
            guard owner.canPresentParentTools,let text=value["text"] as? String,text.utf8.count<=2_000_000 else { replyHandler(nil,"Open this from Grown-ups.");return }
            owner.shareProgress(text,reply:replyHandler)
        case "import":
            guard owner.canPresentParentTools else { replyHandler(nil,"Open this from Grown-ups.");return }
            owner.importProgress(reply:replyHandler)
        case "settings":
            guard owner.canPresentParentTools else { replyHandler(nil,"Open this from Grown-ups.");return }
            owner.showConnectionSettings(reply:replyHandler)
        default: replyHandler(nil,"Unsupported app request.")
        }
    }
}
#endif

// Only these four fields leave the device. The random receipt belongs to one
// increment, and is used only to make a failed delivery safe to retry.
struct PlayCountEnvelope: Codable, Equatable, Sendable {
    let v: Int
    let week: String
    let metric: String
    let receipt: String
}

@MainActor
final class PlayCountsLedger {
    static let worlds = ["echo", "cloud", "cave", "shore", "peak", "fortress"]
    static let allowedMetrics: Set<String> = {
        var result: Set<String> = ["opening", "finished"]
        for world in worlds {
            for name in ["arrival", "midfilm", "midplay", "rewardfilm", "rewardplay", "reward", "break1", "break2"] {
                result.insert("\(world).\(name)")
            }
            for number in 1...4 {
                let prefix = "\(world).q\(number)."
                for name in ["teach", "start", "hint", "demo", "solved", "guided"] {
                    result.insert(prefix + name)
                }
                if world != "fortress" || number < 4 { result.insert(prefix + "next_after_demo") }
            }
        }
        return result
    }()

    private struct Journey: Codable, Equatable {
        var start: Date
        var seen: Set<String> = []
    }
    private struct Pending: Codable, Equatable {
        let event: PlayCountEnvelope
        let expires: Date
    }
    private struct Store: Codable, Equatable {
        var version = 1
        var consentAtEndpoint: String?
        var mayBegin = true
        var journey: Journey?
        var outbox: [Pending] = []
    }

    private let directory: URL
    private let file: URL
    let endpoint: URL?
    private let clock: () -> Date
    private var saved: Store
    private var stoppedAfterStorageError = false
    private static let day: TimeInterval = 86400
    private static let limit = 512
    private static let utcWeek: Calendar = {
        var calendar = Calendar(identifier: .iso8601)
        calendar.timeZone = TimeZone(secondsFromGMT: 0)!
        calendar.firstWeekday = 2
        calendar.minimumDaysInFirstWeek = 4
        return calendar
    }()

    init(directory: URL, endpoint: URL?, now: @escaping () -> Date = Date.init) {
        self.directory = directory.appendingPathComponent("PrivatePlayCounts", isDirectory: true)
        self.file = self.directory.appendingPathComponent("LanternwoodPlayCounts-v1.json")
        self.endpoint = endpoint.flatMap { Self.validEndpoint($0.absoluteString) }
        self.clock = now
        self.saved = Store()
        if let bytes = try? Data(contentsOf: file), bytes.count <= 384_000,
           let record = try? JSONDecoder().decode(Store.self, from: bytes),
           Self.validStored(record) {
            if record.consentAtEndpoint == self.endpoint?.absoluteString {
                saved = record
            } else {
                // A build pointing at a different service needs fresh consent.
                // Keep only the eligibility flag, never route queued counts to it.
                saved.mayBegin = record.mayBegin
                try? persist(saved, force: true)
            }
        } else if FileManager.default.fileExists(atPath: file.path) {
            // An unreadable file cannot establish consent or journey eligibility.
            saved.mayBegin = false
        }
    }

    static func validEndpoint(_ value: String) -> URL? {
        guard let p = URLComponents(string: value), p.scheme == "https", let host = p.host,
              host.contains("."), host.range(of: #"^[A-Za-z0-9.-]+$"#, options: .regularExpression) != nil,
              p.user == nil, p.password == nil, p.port == nil || p.port == 443,
              p.percentEncodedPath == "/v1/count", p.query == nil, p.fragment == nil,
              !value.contains("%"), !value.contains("\\"), let url = p.url else { return nil }
        return url
    }

    private static func validStored(_ record: Store) -> Bool {
        guard record.version == 1, record.outbox.count <= limit,
              record.journey?.seen.isSubset(of: allowedMetrics) ?? true else { return false }
        if let journey = record.journey, record.mayBegin || !journey.seen.contains("opening") { return false }
        if record.consentAtEndpoint == nil && (record.journey != nil || !record.outbox.isEmpty) { return false }
        return record.outbox.allSatisfy { item in
            let e = item.event
            guard e.v == 1, allowedMetrics.contains(e.metric),
                  let uuid = UUID(uuidString: e.receipt), uuid.uuidString.lowercased() == e.receipt,
                  uuid.uuid.6 >> 4 == 4, uuid.uuid.8 >> 6 == 2,
                  e.week.utf8.count == 10, e.week.range(of: #"^[0-9]{4}-[0-9]{2}-[0-9]{2}$"#, options: .regularExpression) != nil
            else { return false }
            let parts = e.week.split(separator: "-").compactMap { Int($0) }
            guard parts.count == 3, let date = utcWeek.date(from: DateComponents(year: parts[0], month: parts[1], day: parts[2])) else { return false }
            let calendar = utcWeek.dateComponents([.year, .month, .day, .weekday], from: date)
            return calendar.year == parts[0] && calendar.month == parts[1] && calendar.day == parts[2] && calendar.weekday == 2
        }
    }

    var configured: Bool { endpoint != nil }
    var enabled: Bool {
        configured && saved.consentAtEndpoint == endpoint?.absoluteString
    }

    private func persist(_ next: Store, force: Bool = false) throws {
        if !force && next == saved { return }
        var folder = directory
        try FileManager.default.createDirectory(at: folder, withIntermediateDirectories: true)
        var values = URLResourceValues()
        values.isExcludedFromBackup = true
        #if canImport(Darwin)
        try folder.setResourceValues(values)
        #endif
        let data = try JSONEncoder().encode(next)
        #if os(iOS)
        try data.write(to: file, options: [.atomic, .completeFileProtectionUntilFirstUserAuthentication])
        #else
        try data.write(to: file, options: .atomic)
        #endif
        saved = next
    }

    func setConsent(_ requested: Bool) throws {
        if requested {
            guard let endpoint else { throw CountsError.unconfigured }
            if enabled && !stoppedAfterStorageError { return }
            var next = Store()
            next.mayBegin = saved.mayBegin
            next.consentAtEndpoint = endpoint.absoluteString
            try persist(next, force: stoppedAfterStorageError)
            stoppedAfterStorageError = false
        } else {
            // Purge pending increments, tokens, times and played milestones together.
            // The eligibility bit keeps a resumed/imported opening out of the funnel.
            let next = Store(mayBegin: saved.mayBegin)
            do {
                try persist(next, force: stoppedAfterStorageError)
                stoppedAfterStorageError = false
            } catch {
                stoppedAfterStorageError = true
                throw error
            }
        }
    }

    func closeAdventure(restored: Bool = false) throws {
        var next = saved
        next.journey = nil
        next.mayBegin = !restored
        do { try persist(next) }
        catch {
            // Avoid attributing later screens to the journey that was just replaced.
            stoppedAfterStorageError = true
            throw error
        }
    }

    private func prune(_ store: inout Store, at now: Date) {
        store.outbox.removeAll {
            let remaining = $0.expires.timeIntervalSince(now)
            return remaining <= 0 || remaining > 21 * Self.day
        }
        if let run = store.journey {
            let elapsed = now.timeIntervalSince(run.start)
            if elapsed < 0 || elapsed >= 7 * Self.day { store.journey = nil }
        }
    }

    private func accepts(_ metric: String, in run: Journey) -> Bool {
        let parts = metric.split(separator: ".").map(String.init)
        if parts.count == 3, parts[2] == "solved" || parts[2] == "guided" {
            let opposite = parts[2] == "solved" ? "guided" : "solved"
            return !run.seen.contains("\(parts[0]).\(parts[1]).\(opposite)")
        }
        if parts.last == "next_after_demo" {
            guard parts.count == 3, let wi = Self.worlds.firstIndex(of: parts[0]),
                  let n = Int(parts[1].dropFirst()), run.seen.contains("\(parts[0]).\(parts[1]).demo") else { return false }
            let next: String
            if n < 4 { next = "\(parts[0]).q\(n+1).start" }
            else {
                guard wi + 1 < Self.worlds.count else { return false }
                next = Self.worlds[wi+1] + ".q1.start"
            }
            return run.seen.contains(next)
        }
        return true
    }

    func mark(_ metric: String) throws {
        guard enabled, !stoppedAfterStorageError, Self.allowedMetrics.contains(metric) else { return }
        let now = clock()
        var next = saved
        prune(&next, at: now)
        guard next.outbox.count < Self.limit else { try persist(next); return }
        if metric == "opening" && next.mayBegin {
            next.mayBegin = false
            next.journey = Journey(start: now)
        }
        guard var run = next.journey, !run.seen.contains(metric), accepts(metric, in: run),
              let monday = Self.utcWeek.dateInterval(of: .weekOfYear, for: run.start)?.start else {
            try persist(next); return
        }
        let parts = Self.utcWeek.dateComponents([.year, .month, .day], from: monday)
        guard let year = parts.year, let month = parts.month, let day = parts.day else { return }
        let week = String(format: "%04d-%02d-%02d", year, month, day)
        let event = PlayCountEnvelope(v: 1, week: week, metric: metric, receipt: UUID().uuidString.lowercased())
        let expires = min(now.addingTimeInterval(21 * Self.day), monday.addingTimeInterval(28 * Self.day))
        run.seen.insert(metric)
        next.journey = run
        next.outbox.append(Pending(event: event, expires: expires))
        try persist(next)
    }

    func next() throws -> PlayCountEnvelope? {
        guard enabled, !stoppedAfterStorageError else { return nil }
        var next = saved
        prune(&next, at: clock())
        try persist(next)
        return saved.outbox.first?.event
    }

    func acknowledge(_ receipt: String) throws {
        guard enabled, saved.outbox.first?.event.receipt == receipt else { return }
        var next = saved
        next.outbox.removeFirst()
        try persist(next)
    }

    enum CountsError: Error { case unconfigured }
}

private final class PlayCountsNoRedirect: NSObject, URLSessionTaskDelegate, @unchecked Sendable {
    nonisolated func urlSession(_ session: URLSession, task: URLSessionTask,
                                willPerformHTTPRedirection response: HTTPURLResponse,
                                newRequest request: URLRequest,
                                completionHandler: @escaping (URLRequest?) -> Void) {
        completionHandler(nil)
    }
}

@MainActor
final class PlayCountsReporter {
    private let ledger: PlayCountsLedger?
    private let sessionFactory: (() -> URLSession)?
    private var session: URLSession?
    private var work: Task<Void, Never>?
    private var retry: Task<Void, Never>?
    private var attempt: UInt = 0
    private var retryDelay: UInt64 = 8
    private var active = false

    init(directory: URL, suppressNetwork: Bool) {
        sessionFactory = nil
        if suppressNetwork { ledger = nil; return }
        let url = PlayCountsLedger.validEndpoint("https://lanternwood-2d80ec2c90048ca92d51.foxforge-studio-sy227.workers.dev/v1/count")
        ledger = PlayCountsLedger(directory: directory, endpoint: url)
    }
    // Allows the Mac smoke test to exercise the same delivery path using URLProtocol.
    init(ledger: PlayCountsLedger, sessionFactory: @escaping () -> URLSession) {
        self.ledger = ledger
        self.sessionFactory = sessionFactory
    }
    var status: [String: Bool] {
        ["configured": ledger?.configured ?? false, "enabled": ledger?.enabled ?? false]
    }
    func setConsent(_ enabled: Bool) throws {
        if !enabled { stop() }
        guard let ledger else { throw PlayCountsLedger.CountsError.unconfigured }
        try ledger.setConsent(enabled)
        if enabled { flush() }
    }
    func closeAdventure(restored: Bool) {
        guard let ledger else { return }
        do { try ledger.closeAdventure(restored: restored) } catch { stop() }
    }
    func mark(_ metric: String) {
        guard let ledger else { return }
        do { try ledger.mark(metric); flush() } catch { /* Learning continues if local storage is unavailable. */ }
    }
    func setActive(_ value: Bool) {
        active = value
        if !value { stop() } else { flush() }
    }

    private func stop() {
        attempt &+= 1
        retry?.cancel(); retry = nil
        work?.cancel(); work = nil
        session?.invalidateAndCancel(); session = nil
        retryDelay = 8
    }

    private func privateSession() -> URLSession {
        if let session { return session }
        if let sessionFactory {
            let injected = sessionFactory()
            session = injected
            return injected
        }
        let config = URLSessionConfiguration.ephemeral
        config.httpCookieStorage = nil
        config.httpShouldSetCookies = false
        config.urlCache = nil
        config.urlCredentialStorage = nil
        config.requestCachePolicy = .reloadIgnoringLocalCacheData
        config.httpMaximumConnectionsPerHost = 1
        config.timeoutIntervalForRequest = 12
        config.timeoutIntervalForResource = 18
        let newSession = URLSession(configuration: config, delegate: PlayCountsNoRedirect(), delegateQueue: nil)
        session = newSession
        return newSession
    }

    private func flush() {
        guard active, let ledger, ledger.enabled, work == nil, retry == nil, let endpoint = ledger.endpoint,
              let event = try? ledger.next(), let body = try? JSONEncoder().encode(event) else { return }
        var request = URLRequest(url: endpoint)
        request.httpMethod = "POST"
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        request.setValue("en", forHTTPHeaderField: "Accept-Language")
        request.setValue("LanternwoodCounts/1", forHTTPHeaderField: "User-Agent")
        request.setValue("no-store", forHTTPHeaderField: "Cache-Control")
        request.httpShouldHandleCookies = false
        request.httpBody = body
        let transport = privateSession(), current = attempt
        work = Task { [weak self] in
            var code: Int?
            do {
                let (_, response) = try await transport.data(for: request)
                if response.url == endpoint { code = (response as? HTTPURLResponse)?.statusCode }
            } catch { /* Offline increments keep their original receipts. */ }
            guard !Task.isCancelled, let self, self.attempt == current else { return }
            self.work = nil
            // 204 also acknowledges a retry already received by the service.
            // Discard permanently invalid/expired increments to keep the queue moving.
            if let code, [204, 400, 410, 413].contains(code) {
                do { try ledger.acknowledge(event.receipt) }
                catch { self.backOff(); return }
                self.retryDelay = 8
                self.flush()
            } else {
                self.backOff()
            }
        }
    }

    private func backOff() {
        guard active, ledger?.enabled == true, retry == nil else { return }
        let seconds = retryDelay, current = attempt
        retryDelay = min(900, retryDelay * 2)
        retry = Task { [weak self] in
            do { try await Task.sleep(nanoseconds: seconds * 1_000_000_000) } catch { return }
            guard !Task.isCancelled, let self, self.attempt == current else { return }
            self.retry = nil
            self.flush()
        }
    }
}
