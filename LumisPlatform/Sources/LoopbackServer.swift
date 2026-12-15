import Foundation
import Network

/// A private, ephemeral loopback-only HTTP server for WebKit module and movie support.
/// It serves an allowlisted read-only .bundle. No API, save or provider key is exposed.
final class LoopbackServer: @unchecked Sendable {
    private let queue=DispatchQueue(label:"app.lumis.bundle-server",qos:.userInitiated)
    private let router: AssetRouter
    private var listener: NWListener?
    private var connections: [ObjectIdentifier:NWConnection]=[:]
    private var boundPort: UInt16=0
    private var reportedReady=false
    var onReady: ((UInt16)->Void)?
    var onFailure: (()->Void)?

    init(root:URL, paths:Set<String>) { router=AssetRouter(root:root,allowedPaths:paths) }
    func start() {
        queue.async { [weak self] in
            guard let self, self.listener == nil else { return }
            do {
                let parameters=NWParameters.tcp
                parameters.requiredLocalEndpoint = .hostPort(host: .ipv4(.loopback), port: .any)
                let server=try NWListener(using:parameters)
                self.listener=server
                server.newConnectionHandler={ [weak self] connection in self?.accept(connection) }
                server.stateUpdateHandler={ [weak self, weak server] state in
                    guard let self else { return }
                    switch state {
                    case .ready:
                        guard let port=server?.port?.rawValue else { self.onFailure?(); return }
                        self.boundPort=port
                        if !self.reportedReady { self.reportedReady=true;self.onReady?(port) }
                    case .failed: self.onFailure?()
                    default: break
                    }
                }
                server.start(queue:self.queue)
            } catch { self.onFailure?() }
        }
    }
    func stop() {
        queue.async { [self] in
            self.listener?.cancel();self.listener=nil
            for connection in self.connections.values { connection.cancel() }
            self.connections.removeAll();self.reportedReady=false
        }
    }
    private func accept(_ connection:NWConnection) {
        guard connections.count < 24 else { connection.cancel();return }
        let key=ObjectIdentifier(connection)
        connections[key]=connection
        connection.stateUpdateHandler={ [weak self,weak connection] state in
            if case .cancelled=state { self?.connections.removeValue(forKey:key) }
            if case .failed=state { connection?.cancel();self?.connections.removeValue(forKey:key) }
        }
        connection.start(queue:queue)
        let timeout=DispatchWorkItem { [weak connection] in connection?.cancel() }
        queue.asyncAfter(deadline:.now()+12,execute:timeout)
        receive(connection,buffer:Data(),timeout:timeout)
    }
    private func receive(_ connection:NWConnection,buffer:Data,timeout:DispatchWorkItem) {
        connection.receive(minimumIncompleteLength:1,maximumLength:8192) { [weak self,weak connection] chunk,_,complete,error in
            guard let self,let connection else { return }
            var bytes=buffer
            if let chunk { bytes.append(chunk) }
            let ending=Data([13,10,13,10])
            if let delimiter=bytes.range(of:ending) {
                let header=Data(bytes[..<delimiter.lowerBound])
                let reply=self.router.response(header:header,port:self.boundPort)
                var wire=reply.wireHeader();wire.append(reply.data)
                connection.send(content:wire,completion:.contentProcessed { _ in timeout.cancel();connection.cancel() })
                return
            }
            guard bytes.count <= AssetRouter.maxHeaderBytes, error == nil, !complete else { timeout.cancel();connection.cancel();return }
            self.receive(connection,buffer:bytes,timeout:timeout)
        }
    }
}
