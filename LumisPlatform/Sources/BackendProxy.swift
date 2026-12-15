import Foundation
#if canImport(FoundationNetworking)
import FoundationNetworking
#endif

/// Optional requests to the publisher's own HTTPS backend. Provider API keys are NEVER
/// loaded from the bundle, requested from a child, or returned to JavaScript.
@MainActor
final class BackendProxy {
    private(set) var configuration: BackendConfiguration
    private let settingsURL: URL
    private let narrationIDs: Set<String>
    private var tasks: [String:Task<Void,Never>] = [:]
    private var session: URLSession
    private var redirectPolicy: SameOriginRedirectPolicy

    init(directory:URL,bundle:Bundle,offlineForTests:Bool=false) {
        settingsURL=directory.appendingPathComponent("NativeSettings.json")
        var defaults=BackendConfiguration()
        if let url=bundle.url(forResource:"BackendSettings",withExtension:"json"),
           let data=try? Data(contentsOf:url),let config=try? JSONDecoder().decode(BackendConfiguration.self,from:data) { defaults=config }
        if let data=try? Data(contentsOf:settingsURL),var saved=try? JSONDecoder().decode(BackendConfiguration.self,from:data) {
            // Deployment permission is only controlled by the shipped configuration.
            saved.allowCloudTutor=defaults.allowCloudTutor;defaults=saved
        }
        if !defaults.baseURL.isEmpty,BackendConfiguration.normalizedURL(defaults.baseURL)==nil { defaults.baseURL="" }
        if offlineForTests { defaults.baseURL="";defaults.allowCloudTutor=false }
        configuration=defaults
        if let url=bundle.url(forResource:"NarrationIDs",withExtension:"json"),let data=try? Data(contentsOf:url),let values=try? JSONDecoder().decode([String].self,from:data) { narrationIDs=Set(values) } else { narrationIDs=[] }
        redirectPolicy=SameOriginRedirectPolicy(host:BackendConfiguration.normalizedURL(defaults.baseURL)?.host)
        let config=URLSessionConfiguration.ephemeral
        config.httpShouldSetCookies=false;config.httpCookieStorage=nil;config.urlCache=nil
        config.timeoutIntervalForRequest=8;config.timeoutIntervalForResource=10
        config.httpMaximumConnectionsPerHost=4
        session=URLSession(configuration:config,delegate:redirectPolicy,delegateQueue:nil)
    }
    func setURL(_ raw:String) throws {
        let value=raw.trimmingCharacters(in:.whitespacesAndNewlines)
        guard value.isEmpty || BackendConfiguration.normalizedURL(value) != nil else { throw ProxyError.invalidURL }
        var next=configuration
        next.baseURL=value.isEmpty ? "" : BackendConfiguration.normalizedURL(value)!.absoluteString
        try persist(next)
        cancelAll();configuration=next
        redirectPolicy.host=BackendConfiguration.normalizedURL(value)?.host
    }
    func toggleHaptics() throws {
        var next=configuration;next.haptics.toggle()
        try persist(next);configuration=next
    }
    private func persist(_ config:BackendConfiguration) throws {
        try FileManager.default.createDirectory(at:settingsURL.deletingLastPathComponent(),withIntermediateDirectories:true)
        let data=try JSONEncoder().encode(config)
        #if os(iOS)
        try data.write(to:settingsURL,options:[.atomic,.completeFileProtectionUntilFirstUserAuthentication])
        #else
        try data.write(to:settingsURL,options:.atomic)
        #endif
    }
    func cancel(_ id:String) { tasks.removeValue(forKey:id)?.cancel() }
    func cancelAll() { for t in tasks.values { t.cancel() };tasks.removeAll() }
    private func reply(_ status:Int,_ mime:String,_ data:Data) -> [String:Any] {
        ["status":status,"mime":mime,"base64":data.base64EncodedString()]
    }
    private func json(_ status:Int,_ value:[String:Any]) -> [String:Any] {
        reply(status,"application/json",(try? JSONSerialization.data(withJSONObject:value)) ?? Data("{}".utf8))
    }
    func request(_ message:[String:Any], completion:@escaping ([String:Any])->Void) {
        guard let id=message["requestID"] as? String,id.count<100,
              let path=message["path"] as? String,["/api/health","/api/voice","/api/tutor"].contains(path),
              let method=message["method"] as? String,
              (path=="/api/health" ? method=="GET" : method=="POST"),
              let body=message["body"] as? String,body.utf8.count<=64_000,
              tasks.count<6 else { completion(json(400,["error":"Unsupported request."]));return }
        if path=="/api/voice" {
            guard let data=body.data(using:.utf8),let obj=try? JSONSerialization.jsonObject(with:data) as? [String:Any],obj.count==1,let line=obj["id"] as? String,narrationIDs.contains(line) else {
                completion(json(400,["error":"Only authored narration is supported."]));return
            }
        }
        if path=="/api/tutor" && !configuration.allowCloudTutor {
            completion(json(503,["error":"On-device adaptation is active."]));return
        }
        guard let base=BackendConfiguration.normalizedURL(configuration.baseURL) else {
            completion(path=="/api/health" ? json(200,["voice":["configured":false],"tutor":["cloudAvailable":false],"native":true]) : json(503,["error":"Play continues offline."]))
            return
        }
        guard let url=URL(string:path,relativeTo:base)?.absoluteURL else { completion(json(400,[:]));return }
        var request=URLRequest(url:url)
        request.httpMethod=method
        request.setValue(base.absoluteString,forHTTPHeaderField:"Origin")
        request.setValue("application/json",forHTTPHeaderField:"Content-Type")
        request.setValue("no-cache",forHTTPHeaderField:"Cache-Control")
        if method=="POST" { request.httpBody=Data(body.utf8) }
        let operation=Task { [weak self] in
            guard let self else { return }
            defer { tasks.removeValue(forKey:id) }
            do {
                let (data,response)=try await session.data(for:request)
                try Task.checkCancellation()
                guard let http=response as? HTTPURLResponse,
                      http.url?.scheme=="https",http.url?.host==base.host,
                      http.url?.port==nil || http.url?.port==443,
                      data.count<=5_000_000 else { completion(json(502,["error":"Service is resting."]));return }
                if path=="/api/health" {
                    let raw=(try? JSONSerialization.jsonObject(with:data)) as? [String:Any]
                    let voice=(raw?["voice"] as? [String:Any])?["configured"] as? Bool ?? false
                    let cloud=(raw?["tutor"] as? [String:Any])?["cloudAvailable"] as? Bool ?? false
                    completion(json(200,["voice":["configured":http.statusCode==200 && voice],"tutor":["cloudAvailable":configuration.allowCloudTutor && cloud],"native":true]));return
                }
                let type=http.mimeType ?? "application/json"
                guard http.statusCode==200,type.hasPrefix(path=="/api/voice" ? "audio/" : "application/json") else {
                    completion(json(503,["error":"Service is resting. Keep playing."]));return
                }
                completion(reply(200,type,data))
            } catch { completion(json(503,["error":"Service is resting. Keep playing."])) }
        }
        tasks[id]=operation
    }
    enum ProxyError:Error { case invalidURL }
}

/// No provider credentials or learning summaries can follow an off-origin redirect.
private final class SameOriginRedirectPolicy:NSObject,URLSessionTaskDelegate,@unchecked Sendable {
    private let lock=NSLock()
    private var storedHost:String?
    var host:String? { get { lock.lock();defer{lock.unlock()};return storedHost } set { lock.lock();storedHost=newValue;lock.unlock() } }
    init(host:String?) { storedHost=host }
    func urlSession(_ session:URLSession,task:URLSessionTask,willPerformHTTPRedirection response:HTTPURLResponse,newRequest request:URLRequest,completionHandler:@escaping (URLRequest?)->Void) {
        let allowed=request.url?.scheme=="https" && request.url?.host==host && (request.url?.port==nil || request.url?.port==443)
        completionHandler(allowed ? request : nil)
    }
}
