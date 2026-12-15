import Foundation

/// Native durable mirror of the web engine's validated saves. Never sent to a server.
/// Full semantic curriculum validation still belongs to core/engine.js on restore.
final class ProgressVault {
    static let mainKey="lumis-kingdom-star-keeper:v1"
    static let prototypeKey="lumis-picnic-prototype:v1"
    static let starCupKey="lumis-star-cup:v1"
    static let starCupV3Key="lumis-star-cup:v2"
    static let grade2Key="lumis-star-cup:grade2:v1"
    static let focusKey="lumis-star-cup:grade2:focus:v1"
    static let keys:Set<String>=[mainKey,mainKey+":previous",prototypeKey,prototypeKey+":previous",starCupKey,starCupKey+":previous",starCupV3Key,starCupV3Key+":previous",grade2Key,grade2Key+":previous",focusKey,focusKey+":previous"]
    private(set) var snapshot:[String:String]=[:]
    private(set) var recovered=false
    private(set) var loadProblem=false
    private(set) var lastSequence=0
    let directory:URL
    private var file:URL { directory.appendingPathComponent("Progress.json") }
    private var recovery:URL { directory.appendingPathComponent("Progress-recovery.json") }
    private var prototypeFile:URL { directory.appendingPathComponent("PicnicProgress.json") }
    private var prototypeRecovery:URL { directory.appendingPathComponent("PicnicProgress-recovery.json") }
    private var starCupFile:URL { directory.appendingPathComponent("StarCupProgress.json") }
    private var starCupRecovery:URL { directory.appendingPathComponent("StarCupProgress-recovery.json") }
    private var starCupV3File:URL { directory.appendingPathComponent("StarCupV3Progress.json") }
    private var starCupV3Recovery:URL { directory.appendingPathComponent("StarCupV3Progress-recovery.json") }
    // A new curriculum has its own durable file and save identity. Earlier
    // learning history must never count as completed Grade 2 work.
    private var grade2File:URL { directory.appendingPathComponent("Grade2Progress.json") }
    private var grade2Recovery:URL { directory.appendingPathComponent("Grade2Progress-recovery.json") }
    private var focusFile: URL { directory.appendingPathComponent("FocusGrade2Progress.json") }
    private var focusRecovery: URL { directory.appendingPathComponent("FocusGrade2Progress-recovery.json") }
    init(directory: URL) {
        self.directory = directory
        load();loadPrototype();loadStarCup();loadStarCupV3()
        loadGrade2(key: Self.grade2Key, primary: grade2File, backup: grade2Recovery)
        loadGrade2(key: Self.focusKey, primary: focusFile, backup: focusRecovery)
    }

    private func loadGrade2(key: String, primary: URL, backup: URL) {
        let allowed: Set<String> = [key, key + ":previous"]
        if let data = decode(primary), Set(data.keys).isSubset(of: allowed) {
            snapshot.merge(data) { _, new in new }
            return
        }
        if let data = decode(backup), Set(data.keys).isSubset(of: allowed) {
            snapshot.merge(data) { _, new in new }
            recovered = true
            return
        }
        if FileManager.default.fileExists(atPath: primary.path) {
            snapshot[key] = "{\"needsRecovery\":true}"
        }
    }
    private func loadStarCup() {
        let allowed:Set<String>=[Self.starCupKey,Self.starCupKey+":previous"]
        if let data=decode(starCupFile), Set(data.keys).isSubset(of:allowed) {
            snapshot.merge(data) { _, new in new };return
        }
        if let data=decode(starCupRecovery), Set(data.keys).isSubset(of:allowed) {
            snapshot.merge(data) { _, new in new };recovered=true;return
        }
        if FileManager.default.fileExists(atPath:starCupFile.path) {
            snapshot[Self.starCupKey]="{\"needsRecovery\":true}"
        }
    }
    private func loadStarCupV3() {
        let allowed:Set<String>=[Self.starCupV3Key,Self.starCupV3Key+":previous"]
        if let data=decode(starCupV3File), Set(data.keys).isSubset(of:allowed) {
            snapshot.merge(data) { _, new in new };return
        }
        if let data=decode(starCupV3Recovery), Set(data.keys).isSubset(of:allowed) {
            snapshot.merge(data) { _, new in new };recovered=true;return
        }
        if FileManager.default.fileExists(atPath:starCupV3File.path) {
            snapshot[Self.starCupV3Key]="{\"needsRecovery\":true}"
        }
    }
    private func loadPrototype() {
        let allowed:Set<String>=[Self.prototypeKey,Self.prototypeKey+":previous"]
        if let data=decode(prototypeFile), Set(data.keys).isSubset(of:allowed) {
            snapshot.merge(data) { _, new in new };return
        }
        if let data=decode(prototypeRecovery), Set(data.keys).isSubset(of:allowed) {
            snapshot.merge(data) { _, new in new };recovered=true;return
        }
        if FileManager.default.fileExists(atPath:prototypeFile.path) {
            snapshot[Self.prototypeKey]="{\"needsRecovery\":true}"
        }
    }
    static func valid(_ snapshot:[String:String]) -> Bool {
        guard Set(snapshot.keys).isSubset(of:keys) else { return false }
        var size=0
        for (key,text) in snapshot {
            guard let bytes=text.data(using:.utf8),bytes.count<=2_000_000 else { return false }
            size += bytes.count
            if key == Self.starCupKey || key == Self.starCupKey+":previous" {
                guard let value=try? JSONSerialization.jsonObject(with:bytes) as? [String:Any],
                      (value["schema"] as? Int)==1,
                      (value["content"] as? String)=="star-cup-1",
                      value["history"] is [Any], value["settings"] is [String:Any] else { return false }
                continue
            }
            if key == Self.starCupV3Key || key == Self.starCupV3Key+":previous" {
                guard let value=try? JSONSerialization.jsonObject(with:bytes) as? [String:Any],
                      (value["schema"] as? Int)==1,
                      (value["content"] as? String)=="star-cup-3",
                      value["history"] is [Any], value["settings"] is [String:Any] else { return false }
                continue
            }
            if key == Self.grade2Key || key == Self.grade2Key+":previous" {
                guard let value=try? JSONSerialization.jsonObject(with:bytes) as? [String:Any],
                      (value["schema"] as? Int)==1,
                      (value["content"] as? String)=="star-cup-grade2-6",
                      value["history"] is [Any], value["settings"] is [String:Any] else { return false }
                continue
            }
            if key == Self.focusKey || key == Self.focusKey + ":previous" {
                guard let value = try? JSONSerialization.jsonObject(with: bytes) as? [String: Any],
                      (value["schema"] as? Int) == 1,
                      (value["content"] as? String) == "star-cup-grade2-focus-1",
                      value["history"] is [String], value["settings"] is [String: Any],
                      value["outcomes"] is [String: String] else { return false }
                continue
            }
            if key == Self.prototypeKey || key == Self.prototypeKey+":previous" {
                guard let value=try? JSONSerialization.jsonObject(with:bytes) as? [String:Any],
                      (value["schema"] as? Int)==1,
                      (value["content"] as? String)=="picnic-prototype-1",
                      value["runID"] is String, value["history"] is [Any],
                      value["settings"] is [String:Any] else { return false }
                continue
            }
            if key != Self.mainKey { continue }
            guard let value=try? JSONSerialization.jsonObject(with:bytes) as? [String:Any],
                  (value["schema"] as? Int)==1,
                  ["sunny-hills-1","kingdom-journey-2"].contains(value["content"] as? String ?? ""),
                  value["history"] is [Any], value["settings"] is [String:Any] else { return false }
        }
        return size<=4_000_000
    }
    private func decode(_ file:URL) -> [String:String]? {
        guard let data=try? Data(contentsOf:file),data.count<=4_500_000,
              let data=try? JSONDecoder().decode([String:String].self,from:data),Self.valid(data) else { return nil }
        return data
    }
    private func load() {
        if let current=decode(file) { snapshot=current;return }
        if let backup=decode(recovery) { snapshot=backup;recovered=true;return }
        if FileManager.default.fileExists(atPath:file.path) {
            loadProblem=true
            // Deliberately seed invalid data: the existing createStore will protect it
            // from being overwritten and offer adult backup/import recovery.
            snapshot[Self.mainKey]="{\"needsRecovery\":true}"
        }
    }
    func resetSequence() { lastSequence=0 }
    func save(_ value:[String:String],sequence:Int) throws {
        guard sequence>lastSequence else { return }
        let legacy=value.filter { $0.key == Self.mainKey || $0.key == Self.mainKey+":previous" }
        let prototype=value.filter { $0.key == Self.prototypeKey || $0.key == Self.prototypeKey+":previous" }
        let oldLegacy=snapshot.filter { $0.key == Self.mainKey || $0.key == Self.mainKey+":previous" }
        let priorStarCup=value.filter { $0.key == Self.starCupKey || $0.key == Self.starCupKey+":previous" }
        let oldPriorStarCup=snapshot.filter { $0.key == Self.starCupKey || $0.key == Self.starCupKey+":previous" }
        let oldPrototype=snapshot.filter { $0.key == Self.prototypeKey || $0.key == Self.prototypeKey+":previous" }
        let starCupV3=value.filter { $0.key == Self.starCupV3Key || $0.key == Self.starCupV3Key+":previous" }
        let oldStarCupV3=snapshot.filter { $0.key == Self.starCupV3Key || $0.key == Self.starCupV3Key+":previous" }
        let grade2=value.filter { $0.key == Self.grade2Key || $0.key == Self.grade2Key+":previous" }
        let oldGrade2=snapshot.filter { $0.key == Self.grade2Key || $0.key == Self.grade2Key+":previous" }
        let focus = value.filter { $0.key == Self.focusKey || $0.key == Self.focusKey + ":previous" }
        let oldFocus = snapshot.filter { $0.key == Self.focusKey || $0.key == Self.focusKey + ":previous" }
        // A prior journey may have loaded its native recovery marker. Preserve
        // that exact, unchanged namespace and its original damaged file while
        // allowing the independent Star Cup namespace to save. New markers
        // supplied by the page still fail the normal validation below.
        let recoveryMarker="{\"needsRecovery\":true}"
        let preserveLegacy=legacy == oldLegacy && oldLegacy[Self.mainKey] == recoveryMarker
        let preservePrototype=prototype == oldPrototype && oldPrototype[Self.prototypeKey] == recoveryMarker
        let preservePriorStarCup=priorStarCup == oldPriorStarCup && oldPriorStarCup[Self.starCupKey] == recoveryMarker
        let preserveStarCupV3=starCupV3 == oldStarCupV3 && oldStarCupV3[Self.starCupV3Key] == recoveryMarker
        let preserveGrade2=grade2 == oldGrade2 && oldGrade2[Self.grade2Key] == recoveryMarker
        let preserveFocus = focus == oldFocus && oldFocus[Self.focusKey] == recoveryMarker
        var validationValue=value
        if preserveLegacy {
            validationValue.removeValue(forKey:Self.mainKey)
            validationValue.removeValue(forKey:Self.mainKey+":previous")
        }
        if preservePrototype {
            validationValue.removeValue(forKey:Self.prototypeKey)
            validationValue.removeValue(forKey:Self.prototypeKey+":previous")
        }
        if preservePriorStarCup {
            validationValue.removeValue(forKey:Self.starCupKey)
            validationValue.removeValue(forKey:Self.starCupKey+":previous")
        }
        if preserveStarCupV3 {
            validationValue.removeValue(forKey:Self.starCupV3Key)
            validationValue.removeValue(forKey:Self.starCupV3Key+":previous")
        }
        if preserveGrade2 {
            validationValue.removeValue(forKey:Self.grade2Key)
            validationValue.removeValue(forKey:Self.grade2Key+":previous")
        }
        if preserveFocus {
            validationValue.removeValue(forKey: Self.focusKey)
            validationValue.removeValue(forKey: Self.focusKey + ":previous")
        }
        guard Self.valid(validationValue) else { throw VaultError.invalid }
        // A genuinely valid explicit import can recover from corrupt data.
        try FileManager.default.createDirectory(at:directory,withIntermediateDirectories:true)
        let encoder=JSONEncoder();encoder.outputFormatting=[.sortedKeys]
        // Keep the original journey file readable by the pre-update app.
        // The prototype has its own durable file and recovery copy.
        let starCup=value.filter { $0.key == Self.starCupKey || $0.key == Self.starCupKey+":previous" }
        let oldStarCup=snapshot.filter { $0.key == Self.starCupKey || $0.key == Self.starCupKey+":previous" }
        // Save only changed namespaces; repair a missing or corrupt primary from recovery.
        if !preserveLegacy && (legacy != oldLegacy || (!legacy.isEmpty && decode(file) == nil)) {
            if let previous=try? Data(contentsOf:file),decode(file) != nil { try protectedWrite(previous,to:recovery) }
            try protectedWrite(try encoder.encode(legacy),to:file)
        }
        if !preservePrototype && (prototype != oldPrototype || (!prototype.isEmpty && decode(prototypeFile) == nil)) {
            if let previous=try? Data(contentsOf:prototypeFile),decode(prototypeFile) != nil { try protectedWrite(previous,to:prototypeRecovery) }
            try protectedWrite(try encoder.encode(prototype),to:prototypeFile)
        }
        if !preservePriorStarCup && (starCup != oldStarCup || (!starCup.isEmpty && decode(starCupFile) == nil)) {
            if let previous=try? Data(contentsOf:starCupFile),decode(starCupFile) != nil { try protectedWrite(previous,to:starCupRecovery) }
            try protectedWrite(try encoder.encode(starCup),to:starCupFile)
        }
        if !preserveStarCupV3 && (starCupV3 != oldStarCupV3 || (!starCupV3.isEmpty && decode(starCupV3File) == nil)) {
            if let previous=try? Data(contentsOf:starCupV3File),decode(starCupV3File) != nil { try protectedWrite(previous,to:starCupV3Recovery) }
            try protectedWrite(try encoder.encode(starCupV3),to:starCupV3File)
        }
        if !preserveGrade2 && (grade2 != oldGrade2 || (!grade2.isEmpty && decode(grade2File) == nil)) {
            if let previous=try? Data(contentsOf:grade2File),decode(grade2File) != nil { try protectedWrite(previous,to:grade2Recovery) }
            try protectedWrite(try encoder.encode(grade2),to:grade2File)
        }
        if !preserveFocus && (focus != oldFocus || (!focus.isEmpty && decode(focusFile) == nil)) {
            if let previous = try? Data(contentsOf: focusFile), decode(focusFile) != nil {
                try protectedWrite(previous, to: focusRecovery)
            }
            try protectedWrite(try encoder.encode(focus), to: focusFile)
        }
        snapshot=value;lastSequence=sequence;loadProblem=preserveLegacy
    }
    private func protectedWrite(_ data:Data,to url:URL) throws {
        #if os(iOS)
        try data.write(to:url,options:[.atomic,.completeFileProtectionUntilFirstUserAuthentication])
        #else
        try data.write(to:url,options:.atomic)
        #endif
    }
    enum VaultError:Error { case invalid }
}

struct BackendConfiguration: Codable, Equatable {
    var baseURL:String=""
    var haptics:Bool=true
    // Deliberate deployment control, not a child-facing consent shortcut.
    var allowCloudTutor:Bool=false
    static func normalizedURL(_ text:String) -> URL? {
        guard let parts=URLComponents(string:text.trimmingCharacters(in:.whitespacesAndNewlines)),
              parts.scheme?.lowercased()=="https",let host=parts.host?.lowercased(),
              parts.user==nil,parts.password==nil,parts.query==nil,parts.fragment==nil,
              parts.port==nil || parts.port==443,
              parts.path.isEmpty || parts.path=="/",
              !host.isEmpty,!host.contains(":"),host.contains("."),
              host != "localhost", !host.hasSuffix(".local"),
              host.range(of:"^[0-9.]+$",options:.regularExpression)==nil,
              !host.contains("%") else { return nil }
        return URL(string:"https://"+host)
    }
}
