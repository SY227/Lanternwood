import Foundation

/// Pure HTTP/resource policy, shared by the iOS loopback server and command-line tests.
/// Only exact bundle files can be read. This server never exposes saves or secrets.
struct AssetRouter {
    struct Reply {
        let status: Int
        var headers: [String: String]
        let data: Data
        func wireHeader() -> Data {
            let names = [200:"OK",206:"Partial Content",400:"Bad Request",403:"Forbidden",404:"Not Found",405:"Method Not Allowed",416:"Range Not Satisfiable",431:"Request Header Fields Too Large",500:"Internal Server Error"]
            let fields = headers.sorted { $0.key < $1.key }.map { "\($0.key): \($0.value)\r\n" }.joined()
            return Data("HTTP/1.1 \(status) \(names[status] ?? "Error")\r\n\(fields)\r\n".utf8)
        }
    }
    let root: URL
    let allowedPaths: Set<String>
    static let maxHeaderBytes = 16_384
    static let csp = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob:; connect-src 'self'; font-src 'self' data:; object-src 'none'; frame-src 'none'; base-uri 'none'; form-action 'none'"

    static func mime(_ path: String) -> String {
        switch URL(fileURLWithPath: path).pathExtension.lowercased() {
        case "html": return "text/html; charset=utf-8"
        case "js", "mjs": return "text/javascript; charset=utf-8"
        case "css": return "text/css; charset=utf-8"
        case "json": return "application/json; charset=utf-8"
        case "svg": return "image/svg+xml"
        case "webp": return "image/webp"
        case "jpg", "jpeg": return "image/jpeg"
        case "png": return "image/png"
        case "mp4": return "video/mp4"
        case "mp3": return "audio/mpeg"
        default: return "application/octet-stream"
        }
    }
    static func normalizedPath(_ target: String) -> String? {
        guard target.hasPrefix("/"), !target.hasPrefix("//"), target.utf8.count < 4096 else { return nil }
        let raw = String(target.split(separator: "?", maxSplits: 1, omittingEmptySubsequences: false)[0])
        guard let path = raw.removingPercentEncoding,
              !path.contains("\\"), !path.contains("\0"), !path.contains("%"),
              !path.contains("\r"), !path.contains("\n") else { return nil }
        let components = path.split(separator: "/", omittingEmptySubsequences: false)
        guard !components.dropFirst().contains(where: { $0 == ".." || $0 == "." || $0.hasPrefix(".") }) else { return nil }
        return path == "/" ? "/index.html" : path
    }
    static func byteRange(_ value: String, count: Int) -> Range<Int>? {
        guard count > 0, value.hasPrefix("bytes="), !value.contains(",") else { return nil }
        let pair = value.dropFirst(6).split(separator:"-", maxSplits:1, omittingEmptySubsequences:false)
        guard pair.count == 2 else { return nil }
        func number(_ value: Substring) -> Int? {
            guard !value.isEmpty, value.allSatisfy({ $0 >= "0" && $0 <= "9" }) else { return nil }
            return Int(value)
        }
        if pair[0].isEmpty {
            guard let suffix = number(pair[1]), suffix > 0 else { return nil }
            return max(0,count - min(suffix,count))..<count
        }
        guard let start = number(pair[0]), start < count else { return nil }
        if pair[1].isEmpty { return start..<count }
        guard let end = number(pair[1]), end >= start else { return nil }
        return start..<(min(end, count - 1) + 1)
    }
    func response(header: Data, port: UInt16) -> Reply {
        func error(_ status: Int) -> Reply {
            let data = Data("Resource unavailable.".utf8)
            return Reply(status:status, headers:["Content-Type":"text/plain; charset=utf-8","Content-Length":String(data.count),"Connection":"close","Cache-Control":"no-store","X-Content-Type-Options":"nosniff"],data:data)
        }
        guard header.count <= Self.maxHeaderBytes else { return error(431) }
        guard let text = String(data:header,encoding:.utf8), let first = text.components(separatedBy:"\r\n").first else { return error(400) }
        let request = first.split(separator:" ",omittingEmptySubsequences:false)
        guard request.count == 3, request[2] == "HTTP/1.1" || request[2] == "HTTP/1.0" else { return error(400) }
        guard request[0] == "GET" || request[0] == "HEAD" else { return error(405) }
        var fields: [String:String] = [:]
        for line in text.components(separatedBy:"\r\n").dropFirst() where !line.isEmpty {
            guard let colon=line.firstIndex(of:":"), !line.hasPrefix(" "), !line.hasPrefix("\t") else { return error(400) }
            let key=String(line[..<colon]).lowercased()
            guard fields[key] == nil else { return error(400) }
            fields[key]=String(line[line.index(after:colon)...]).trimmingCharacters(in:.whitespaces)
        }
        let host="127.0.0.1:\(port)"
        guard fields["host"] == host else { return error(403) }
        if let origin=fields["origin"], origin != "http://\(host)" { return error(403) }
        if fields["sec-fetch-site"] == "cross-site" { return error(403) }
        guard let path=Self.normalizedPath(String(request[1])), allowedPaths.contains(path) else { return error(404) }
        let file=root.appendingPathComponent(String(path.dropFirst())).standardizedFileURL
        guard file.path.hasPrefix(root.standardizedFileURL.path + "/"),
              let content=try? Data(contentsOf:file,options:.mappedIfSafe) else { return error(404) }
        var headers=["Content-Type":Self.mime(path),"Content-Length":String(content.count),"Connection":"close","Accept-Ranges":"bytes","X-Content-Type-Options":"nosniff","Content-Security-Policy":Self.csp,"Cache-Control":path.hasPrefix("/assets/") ? "private, max-age=86400" : "no-store","Referrer-Policy":"same-origin"]
        var range=0..<content.count
        var status=200
        if let value=fields["range"] {
            guard let selected=Self.byteRange(value,count:content.count) else {
                var reply=error(416);reply.headers["Content-Range"]="bytes */\(content.count)";return reply
            }
            range=selected;status=206
            headers["Content-Length"]=String(range.count)
            headers["Content-Range"]="bytes \(range.lowerBound)-\(range.upperBound-1)/\(content.count)"
        }
        return Reply(status:status,headers:headers,data:request[0]=="HEAD" ? Data() : content.subdata(in:range))
    }
}
