import SwiftUI
import UIKit
import WebKit
import AVFoundation

struct LumisGameHost:UIViewControllerRepresentable {
    func makeUIViewController(context:Context) -> LumisGameViewController { LumisGameViewController() }
    func updateUIViewController(_ uiViewController:LumisGameViewController,context:Context) {}
}

@MainActor
final class LumisGameViewController:UIViewController,WKNavigationDelegate,WKUIDelegate {
    private(set) var webView:WKWebView!
    private var server:LoopbackServer?
    private var bridge:LumisMessageBridge!
    private var contentRoot:URL?
    private var allowedAudioPaths=Set<String>()
    private var offlinePlayer:AVAudioPlayer?
    private var offlineRequestID:String?
    private var offlineReply:((Any?,String?)->Void)?
    private var offlineToken=UUID()
    private var pageURL:URL?
    private(set) var port:UInt16=0
    private var lastLifecycle:String?
    private var mediaGate=LumisMediaSuspensionGate()
    private var lifecycleSequence=0
    private var lifecycleDeliveryRetries=0
    #if DEBUG
    private var diagnosticBoot:UUID?
    #endif
    private var lastLayout:String?
    private var bootID=UUID()
    private var ready=false
    private var reloading=false
    private var active=true
    private var interrupted=false
    var nativeSheet=false
    var gameScreen="map"
    var gamePaused=false
    var pendingFileReply:((Any?,String?)->Void)?
    var pendingSettingsReply:((Any?,String?)->Void)?
    var pendingShareURL:URL?
    let playCounts: PlayCountsReporter
    let vault:ProgressVault
    let proxy:BackendProxy
    private let loading=UIStackView()
    private let spinner=UIActivityIndicatorView(style:.large)
    private let loadingTitle=UILabel()
    private let retry=UIButton(type:.system)
    private let rotate=UIStackView()
    private let selection=UISelectionFeedbackGenerator()
    private let success=UINotificationFeedbackGenerator()

    init() {
        var root=(FileManager.default.urls(for:.applicationSupportDirectory,in:.userDomainMask).first ?? FileManager.default.temporaryDirectory).appendingPathComponent("LumisKingdom",isDirectory:true)
        var testMode=false
        #if DEBUG
        testMode=ProcessInfo.processInfo.arguments.contains("--ui-testing-fresh") || ProcessInfo.processInfo.environment["XCTestConfigurationFilePath"] != nil
        if testMode { root=root.appendingPathComponent("UITestSandbox-"+UUID().uuidString) }
        #endif
        let countsDisabled = testMode || ProcessInfo.processInfo.arguments.contains("--ui-testing-fresh") ||
            ProcessInfo.processInfo.environment["XCTestConfigurationFilePath"] != nil
        playCounts = PlayCountsReporter(directory: root, suppressNetwork: countsDisabled)
        vault=ProgressVault(directory:root)
        proxy=BackendProxy(directory:root,bundle:.main,offlineForTests:testMode)
        super.init(nibName:nil,bundle:nil)
    }
    required init?(coder:NSCoder) { fatalError("Use programmatic construction.") }
    override var supportedInterfaceOrientations:UIInterfaceOrientationMask { .landscape }
    override var preferredInterfaceOrientationForPresentation:UIInterfaceOrientation { .landscapeRight }
    override var shouldAutorotate:Bool { true }
    override var prefersStatusBarHidden:Bool { true }
    override var prefersHomeIndicatorAutoHidden:Bool { ready && gameScreen != "parents" }
    var canPresentParentTools:Bool { gameScreen=="parents" && !nativeSheet && active && !interrupted }
    private var usableLandscape:Bool { view.bounds.width > view.bounds.height && view.bounds.width >= 640 && view.bounds.height >= 340 }
    private var mayRun:Bool { active && !nativeSheet && !interrupted && usableLandscape }

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor=UIColor(red:0.91,green:0.97,blue:0.99,alpha:1)
        setupLoading()
        setupRotationNotice()
        NotificationCenter.default.addObserver(self,selector:#selector(resignActive),name:UIApplication.willResignActiveNotification,object:nil)
        NotificationCenter.default.addObserver(self,selector:#selector(becomeActive),name:UIApplication.didBecomeActiveNotification,object:nil)
        NotificationCenter.default.addObserver(self,selector:#selector(audioInterruption(_:)),name:AVAudioSession.interruptionNotification,object:nil)
        NotificationCenter.default.addObserver(self,selector:#selector(accessibilityChanged),name:UIAccessibility.reduceMotionStatusDidChangeNotification,object:nil)
        NotificationCenter.default.addObserver(self,selector:#selector(accessibilityChanged),name:UIAccessibility.voiceOverStatusDidChangeNotification,object:nil)
        active=UIApplication.shared.applicationState == .active
        playCounts.setActive(active)
        configureAudio()
        startServer()
    }
    override func viewDidAppear(_ animated:Bool) {
        super.viewDidAppear(animated)
        view.window?.windowScene?.sizeRestrictions?.minimumSize=CGSize(width:640,height:340)
        view.window?.windowScene?.requestGeometryUpdate(.iOS(interfaceOrientations:.landscape)) { _ in /* Resizable iPad windows use the calm rotation notice instead. */ }
        syncLifecycle()
    }
    override func viewDidLayoutSubviews() {
        super.viewDidLayoutSubviews()
        rotate.isHidden=usableLandscape
        if !rotate.isHidden { view.bringSubviewToFront(rotate) }
        updateWebLayout();syncLifecycle()
    }
    override func viewSafeAreaInsetsDidChange() { super.viewSafeAreaInsetsDidChange();updateWebLayout() }
    private func setupLoading() {
        loading.axis = .vertical;loading.spacing=18;loading.alignment = .center
        loading.backgroundColor=UIColor(red:0.91,green:0.97,blue:0.99,alpha:1)
        loading.layer.cornerRadius=24
        loadingTitle.text="Opening the Star Cup…";loadingTitle.numberOfLines=0;loadingTitle.textAlignment = .center
        loadingTitle.font = .systemFont(ofSize:21,weight:.semibold);loadingTitle.textColor=UIColor(red:0.09,green:0.23,blue:0.38,alpha:1)
        retry.setTitle("Try opening again",for:.normal);retry.addTarget(self,action:#selector(retryOpen),for:.touchUpInside);retry.isHidden=true
        loading.addArrangedSubview(spinner);loading.addArrangedSubview(loadingTitle);loading.addArrangedSubview(retry)
        loading.translatesAutoresizingMaskIntoConstraints=false;view.addSubview(loading)
        NSLayoutConstraint.activate([loading.centerXAnchor.constraint(equalTo:view.centerXAnchor),loading.centerYAnchor.constraint(equalTo:view.centerYAnchor),loading.widthAnchor.constraint(lessThanOrEqualTo:view.safeAreaLayoutGuide.widthAnchor,multiplier:0.8)])
        spinner.startAnimating()
    }
    private func setupRotationNotice() {
        rotate.axis = .vertical;rotate.alignment = .center;rotate.distribution = .fill;rotate.spacing=18
        rotate.backgroundColor=UIColor(red:0.91,green:0.97,blue:0.99,alpha:1)
        rotate.isLayoutMarginsRelativeArrangement=true;rotate.layoutMargins=UIEdgeInsets(top:40,left:24,bottom:40,right:24)
        let symbol=UIImageView(image:UIImage(systemName:"ipad.landscape"));symbol.tintColor = .systemBlue;symbol.contentMode = .scaleAspectFit
        symbol.heightAnchor.constraint(equalToConstant:60).isActive=true
        let text=UILabel();text.text="Turn your device sideways, or make this window wider.\nYour adventure is waiting right here.";text.numberOfLines=0;text.textAlignment = .center;text.font = .systemFont(ofSize:22,weight:.semibold)
        rotate.addArrangedSubview(symbol);rotate.addArrangedSubview(text)
        rotate.translatesAutoresizingMaskIntoConstraints=false;view.addSubview(rotate)
        NSLayoutConstraint.activate([rotate.leadingAnchor.constraint(equalTo:view.leadingAnchor),rotate.trailingAnchor.constraint(equalTo:view.trailingAnchor),rotate.topAnchor.constraint(equalTo:view.topAnchor),rotate.bottomAnchor.constraint(equalTo:view.bottomAnchor)])
        rotate.isHidden=true
    }
    @objc private func retryOpen() { startServer() }
    private func startServer() {
        stopOfflineNarration()
        guard !reloading else { return };reloading=true;ready=false
        webView?.stopLoading();webView?.removeFromSuperview();webView=nil
        loadingTitle.text="Opening the Star Cup…";retry.isHidden=true;spinner.startAnimating();loading.isHidden=false
        server?.stop();server=nil
        guard let root=Bundle.main.url(forResource:"LumisGame",withExtension:"bundle"),
              let manifestURL=Bundle.main.url(forResource:"GameFiles",withExtension:"json"),
              let manifest=try? Data(contentsOf:manifestURL),
              let paths=try? JSONDecoder().decode([String].self,from:manifest),
              paths.contains("/index.html") else { fail("The game files are missing. Reapply the iOS package and rebuild.");return }
        contentRoot=root
        allowedAudioPaths=Set(paths.filter { $0.hasPrefix("/audio/") && $0.hasSuffix(".mp3") })
        let server=LoopbackServer(root:root,paths:Set(paths));self.server=server
        server.onReady={ [weak self,weak server] port in DispatchQueue.main.async {
            guard let self,let server,self.server === server else { return }
            self.openGame(port:port)
        } }
        server.onFailure={ [weak self,weak server] in DispatchQueue.main.async {
            guard let self,let server,self.server === server else { return }
            self.fail("The kingdom could not open. Your saved progress has not been erased.")
        } }
        server.start()
    }
    private func openGame(port:UInt16) {
        webView?.stopLoading();webView?.removeFromSuperview();webView=nil
        lastLifecycle=nil;lastLayout=nil
        mediaGate=LumisMediaSuspensionGate();lifecycleSequence=0;lifecycleDeliveryRetries=0
        let thisBoot=UUID();bootID=thisBoot
        self.port=port;pageURL=URL(string:"http://127.0.0.1:\(port)/index.html")
        #if DEBUG
        if ProcessInfo.processInfo.arguments.contains("--ui-testing-legacy") {
            pageURL=URL(string:"http://127.0.0.1:\(port)/index.html?journey=classic")
        }
        #endif
        vault.resetSequence()
        let configuration=WKWebViewConfiguration()
        // App progress is in ProgressVault, not an ephemeral-port WebKit cookie store.
        configuration.websiteDataStore = .nonPersistent()
        configuration.allowsInlineMediaPlayback=true
        configuration.allowsAirPlayForMediaPlayback=false
        configuration.allowsPictureInPictureMediaPlayback=false
        configuration.mediaTypesRequiringUserActionForPlayback=[]
        configuration.preferences.javaScriptCanOpenWindowsAutomatically=false
        bridge=LumisMessageBridge();bridge.owner=self
        configuration.userContentController.addScriptMessageHandler(bridge,contentWorld:.page,name:"lumis")
        // Start paused until gameReady reconciles native media suspension.
        var bootstrap:[String:Any]=["playCounts":playCounts.status,"snapshot":vault.snapshot,"active":false,"reduceMotion":UIAccessibility.isReduceMotionEnabled,"build":"ios-starcup-5.0.2","offlineNarration":true]
        #if DEBUG
        // App-owned fixture only; not a production URL parameter or a debug web API.
        if ProcessInfo.processInfo.arguments.contains("--ui-testing-fresh") { bootstrap["snapshot"]=[String:String]() }
        #endif
        if let data=try? JSONSerialization.data(withJSONObject:bootstrap,options:[.sortedKeys]),let text=String(data:data,encoding:.utf8) {
            configuration.userContentController.addUserScript(WKUserScript(source:"window.__lumisBootstrap = \(text);",injectionTime:.atDocumentStart,forMainFrameOnly:true))
        }
        let web=WKWebView(frame:.zero,configuration:configuration);webView=web
        web.navigationDelegate=self;web.uiDelegate=self
        web.isOpaque=false;web.backgroundColor=view.backgroundColor
        web.scrollView.backgroundColor=view.backgroundColor;web.scrollView.bounces=false
        web.scrollView.contentInsetAdjustmentBehavior = .never
        web.allowsBackForwardNavigationGestures=false
        #if DEBUG
        web.isInspectable=true
        #endif
        web.translatesAutoresizingMaskIntoConstraints=false;view.insertSubview(web,at:0)
        NSLayoutConstraint.activate([web.leadingAnchor.constraint(equalTo:view.leadingAnchor),web.trailingAnchor.constraint(equalTo:view.trailingAnchor),web.topAnchor.constraint(equalTo:view.topAnchor),web.bottomAnchor.constraint(equalTo:view.bottomAnchor)])
        if let pageURL { web.load(URLRequest(url:pageURL)) }
        reloading=false
        DispatchQueue.main.asyncAfter(deadline:.now()+12) { [weak self] in
            guard let self,self.bootID==thisBoot,!self.ready else { return }
            self.fail("Opening is taking too long. Your saved place is safe. Try opening again.")
        }
    }
    func trusts(_ message:WKScriptMessage) -> Bool {
        let origin=message.frameInfo.securityOrigin
        return message.frameInfo.isMainFrame && message.webView === webView && origin.protocol=="http" && origin.host=="127.0.0.1" && origin.port==Int(port)
    }
    func gameReady() {
        lastLifecycle=nil;lastLayout=nil
        ready=true;reloading=false;loading.isHidden=true;spinner.stopAnimating()
        updateWebLayout();syncLifecycle();setNeedsUpdateOfHomeIndicatorAutoHidden()
        #if DEBUG
        scheduleStartupVideoDiagnostics()
        #endif
    }
    private func fail(_ message:String) {
        reloading=false;ready=false;loading.isHidden=false;loadingTitle.text=message;retry.isHidden=false;spinner.stopAnimating()
        view.bringSubviewToFront(loading)
    }
    func webView(_ webView:WKWebView,didFinish navigation:WKNavigation!) { guard webView === self.webView else { return };updateWebLayout();syncLifecycle() }
    func webView(_ webView:WKWebView,didFailProvisionalNavigation navigation:WKNavigation!,withError error:Error) { guard webView === self.webView else { return };if (error as NSError).code != NSURLErrorCancelled { fail("Opening paused. Your progress is safe. Please try again.") } }
    func webView(_ webView:WKWebView,didFail navigation:WKNavigation!,withError error:Error) { guard webView === self.webView else { return };if (error as NSError).code != NSURLErrorCancelled { fail("Opening paused. Your progress is safe. Please try again.") } }
    func webViewWebContentProcessDidTerminate(_ webView:WKWebView) {
        guard webView === self.webView else { return }
        stopOfflineNarration()
        // Restore from the native snapshot before the engine is created again.
        proxy.cancelAll();ready=false;loading.isHidden=false;loadingTitle.text="Returning to the Star Cup…";spinner.startAnimating()
        openGame(port:port)
    }
    func webView(_ webView:WKWebView,decidePolicyFor navigationAction:WKNavigationAction,decisionHandler:@escaping (WKNavigationActionPolicy)->Void) {
        guard let url=navigationAction.request.url,url.scheme=="http",url.host=="127.0.0.1",url.port==Int(port),
              url.path=="/index.html" || url.path=="/" else { decisionHandler(.cancel);return }
        decisionHandler(.allow)
    }
    func webView(_ webView:WKWebView,createWebViewWith configuration:WKWebViewConfiguration,for navigationAction:WKNavigationAction,windowFeatures:WKWindowFeatures) -> WKWebView? { nil }
    @objc private func resignActive() { active=false;playCounts.setActive(false);syncLifecycle();proxy.cancelAll() }
    @objc private func becomeActive() { active=true;playCounts.setActive(true);configureAudio();syncLifecycle() }
    @objc private func accessibilityChanged() { syncLifecycle() }
    @objc private func audioInterruption(_ note:Notification) {
        guard let raw=note.userInfo?[AVAudioSessionInterruptionTypeKey] as? UInt,let type=AVAudioSession.InterruptionType(rawValue:raw) else { return }
        interrupted=type == .began
        if !interrupted { configureAudio() }
        syncLifecycle()
    }
    private func configureAudio() {
        // Teaching narration is intentional playback, including in Silent Mode.
        // No microphone permission or background audio capability is required.
        do {
            try AVAudioSession.sharedInstance().setCategory(.playback,mode:.default,options:[.mixWithOthers])
            try AVAudioSession.sharedInstance().setActive(true)
        } catch { NSLog("Lanternwood audio session unavailable (%ld)",(error as NSError).code) }
    }
    func playOfflineNarration(src:String,requestID:String,reply:@escaping (Any?,String?)->Void) {
        guard mayRun,!gamePaused else { reply(["status":"cancelled"],nil);return }
        // Only an exact allowlisted, hashed MP3 inside the read-only game bundle.
        // JavaScript cannot supply a URL, traversal path, or provider credential.
        guard src.range(of:"^audio/[a-f0-9]{64}\\.mp3$",options:.regularExpression) != nil,
              allowedAudioPaths.contains("/"+src),let root=contentRoot else {
            reply(["status":"error","code":"clip-unavailable"],nil);return
        }
        let file=root.appendingPathComponent(src).standardizedFileURL
        guard file.path.hasPrefix(root.standardizedFileURL.path+"/"),
              FileManager.default.isReadableFile(atPath:file.path) else {
            reply(["status":"error","code":"clip-unavailable"],nil);return
        }
        stopOfflineNarration()
        do {
            let session=AVAudioSession.sharedInstance()
            try session.setCategory(.playback,mode:.default,options:[.mixWithOthers])
            try session.setActive(true)
            let player=try AVAudioPlayer(contentsOf:file)
            guard player.duration.isFinite,player.duration>0,player.duration<=300,
                  player.prepareToPlay() else {
                reply(["status":"error","code":"clip-decode"],nil);return
            }
            player.volume=0.9
            offlinePlayer=player;offlineRequestID=requestID;offlineReply=reply
            let token=UUID();offlineToken=token
            guard player.play() else { completeOfflineNarration(status:"error",code:"playback-start");return }
            pollOfflineNarration(token:token,deadline:ProcessInfo.processInfo.systemUptime+player.duration+5)
        } catch {
            NSLog("Lanternwood offline narration unavailable (%ld)",(error as NSError).code)
            reply(["status":"error","code":"audio-session-or-decode"],nil)
        }
    }
    func stopOfflineNarration(requestID:String?=nil) {
        if let requestID,requestID != offlineRequestID { return }
        completeOfflineNarration(status:"cancelled")
    }
    private func completeOfflineNarration(status:String,code:String?=nil) {
        let reply=offlineReply
        offlineReply=nil;offlineRequestID=nil;offlineToken=UUID()
        offlinePlayer?.stop();offlinePlayer=nil
        var result=["status":status]
        if let code { result["code"]=code }
        reply?(result,nil)
    }
    private func pollOfflineNarration(token:UUID,deadline:TimeInterval) {
        DispatchQueue.main.asyncAfter(deadline:.now()+0.1) { [weak self] in
            guard let self,self.offlineToken==token,let player=self.offlinePlayer else { return }
            guard self.mayRun,!self.gamePaused else { self.stopOfflineNarration();return }
            if !player.isPlaying {
                // Some AVAudioPlayer versions reset currentTime when a file ends.
                if player.currentTime>=player.duration-0.25 || ProcessInfo.processInfo.systemUptime>=deadline-5-0.25 {
                    self.completeOfflineNarration(status:"ended")
                }
                else { self.completeOfflineNarration(status:"error",code:"playback-interrupted") }
            } else if ProcessInfo.processInfo.systemUptime>=deadline {
                self.completeOfflineNarration(status:"error",code:"playback-timeout")
            } else { self.pollOfflineNarration(token:token,deadline:deadline) }
        }
    }
    func syncLifecycle() {
        let run=mayRun,reduce=UIAccessibility.isReduceMotionEnabled
        if !run { stopOfflineNarration() }
        defer { updateIdleTimer() }
        guard let web=webView else { return }
        // Pausing the page is immediate; resuming is gated on WebKit's completion.
        // Do not use lastLifecycle to count suspensions: ready/layout/accessibility
        // can resend the same lifecycle while WebKit's suspension count is nonzero.
        if !run { deliverLifecycle(active:false,reduce:reduce,to:web) }
        if let suspended=mediaGate.beginTransition(to:!run) {
            let thisBoot=bootID
            NSLog("Lanternwood video lifecycle: %@",suspended ? "suspend" : "resume")
            web.setAllMediaPlaybackSuspended(suspended) { [weak self,weak web] in
                guard let self,let web,self.webView === web,self.bootID==thisBoot else { return }
                self.mediaGate.completeTransition()
                // A background/rotation change during the operation is reconciled
                // before any active event is sent. This also serializes rapid changes.
                self.syncLifecycle()
            }
        } else if run && mediaGate.mayResumePage {
            deliverLifecycle(active:true,reduce:reduce,to:web)
        }
    }
    private func deliverLifecycle(active run:Bool,reduce:Bool,to web:WKWebView) {
        let signature="\(run):\(reduce)"
        guard signature != lastLifecycle else { return }
        lastLifecycle=signature;lifecycleSequence+=1
        let sequence=lifecycleSequence,thisBoot=bootID
        // Native callbacks can finish after a newer lifecycle update. A sequence
        // guard prevents a late active update from waking a backgrounded page.
        let script="""
        if (!window.LumisNative) return false;
        if (sequence < (window.__lumisLifecycleSequence || 0)) return true;
        window.__lumisLifecycleSequence = sequence;
        window.LumisNative.lifecycle(active, reduce);
        return true;
        """
        web.callAsyncJavaScript(script,arguments:["active":run,"reduce":reduce,"sequence":sequence],in:nil,in:.page) { [weak self,weak web] result in
            guard let self,let web,self.webView === web,self.bootID==thisBoot,self.lifecycleSequence==sequence else { return }
            let delivered:Bool
            switch result {
            case .success(let value): delivered=(value as? Bool)==true
            case .failure(let error):
                delivered=false
                NSLog("Lanternwood video lifecycle delivery failed (%ld)",(error as NSError).code)
            }
            if delivered { self.lifecycleDeliveryRetries=0;return }
            self.lastLifecycle=nil
            // Before ready the bridge does not exist yet. gameReady retries it.
            // After ready, retry a transient delivery failure a bounded number of times.
            guard self.ready,self.lifecycleDeliveryRetries<3 else { return }
            self.lifecycleDeliveryRetries+=1
            DispatchQueue.main.asyncAfter(deadline:.now()+0.15) { [weak self,weak web] in
                guard let self,let web,self.webView === web,self.bootID==thisBoot,self.lifecycleSequence==sequence else { return }
                self.syncLifecycle()
            }
        }
    }
    #if DEBUG
    private func scheduleStartupVideoDiagnostics() {
        let thisBoot=bootID
        guard diagnosticBoot != thisBoot,let web=webView else { return }
        diagnosticBoot=thisBoot
        for delay in [2.0,5.0,10.0] {
            DispatchQueue.main.asyncAfter(deadline:.now()+delay) { [weak self,weak web] in
                guard let self,let web,self.webView === web,self.bootID==thisBoot else { return }
                let script="""
                const snapshot = window.StarCup?.snapshot?.();
                const cinema = snapshot?.cinema;
                const video = document.querySelector('.storyplay-video');
                return JSON.stringify({
                  nativeBuild:'ios-starcup-5.0.2', version:window.StarCup?.version || null,
                  screen:snapshot?.screen || null, id:cinema?.id || null,
                  currentTime:video?.currentTime ?? null, readyState:video?.readyState ?? null,
                  paused:video?.paused ?? null, failed:cinema?.failed ?? null,
                  blocked:cinema?.blocked ?? null, errorCode:video?.error?.code ?? null
                });
                """
                NSLog("Lanternwood video probe t=%.0f active=%d suspended=%d pending=%d",delay,self.mayRun ? 1 : 0,self.mediaGate.suspended ? 1 : 0,self.mediaGate.inFlight ? 1 : 0)
                web.callAsyncJavaScript(script,arguments:[:],in:nil,in:.page) { [weak self,weak web] result in
                    guard let self,let web,self.webView === web,self.bootID==thisBoot else { return }
                    switch result {
                    case .success(let value):
                        if let text=value as? String { NSLog("Lanternwood video probe %@",text) }
                    case .failure(let error):
                        NSLog("Lanternwood video probe unavailable (%ld)",(error as NSError).code)
                    }
                }
            }
        }
    }
    #endif
    private func updateWebLayout() {
        guard let web=webView else { return }
        let i=view.safeAreaInsets
        let signature="\(i):\(view.bounds.size)"
        guard signature != lastLayout else { return };lastLayout=signature
        web.callAsyncJavaScript("for (const [key,value] of Object.entries(insets)) document.documentElement.style.setProperty('--ios-'+key, value+'px');",arguments:["insets":["left":Double(i.left),"right":Double(i.right),"top":Double(i.top),"bottom":Double(i.bottom),"height":Double(view.bounds.height),"width":Double(view.bounds.width)]],in:nil,in:.page,completionHandler:nil)
    }
    func updateIdleTimer() {
        UIApplication.shared.isIdleTimerDisabled=ready && mayRun && !gamePaused && ["mission","reward","opening","finale"].contains(gameScreen)
    }
    func haptic(_ kind:String) {
        guard proxy.configuration.haptics,mayRun,!UIAccessibility.isReduceMotionEnabled else { return }
        if kind=="success" { success.notificationOccurred(.success) } else { selection.selectionChanged() }
    }
    func beginNativeSheet() { nativeSheet=true;syncLifecycle() }
    func endNativeSheet() { nativeSheet=false;syncLifecycle() }
    deinit { server?.stop();NotificationCenter.default.removeObserver(self) }
}

// BEGIN MEDIA SUSPENSION GATE
/// The public WebKit API is reference counted, despite its Boolean argument.
/// One transition at a time, paired exactly once per WKWebView. This pure state
/// machine is also compiled by tests/test_native_lifecycle.py on macOS.
struct LumisMediaSuspensionGate {
    private(set) var suspended=false
    private(set) var inFlight=false
    var mayResumePage:Bool { !suspended && !inFlight }
    mutating func beginTransition(to desiredSuspended:Bool) -> Bool? {
        guard !inFlight,suspended != desiredSuspended else { return nil }
        suspended=desiredSuspended;inFlight=true
        return desiredSuspended
    }
    mutating func completeTransition() { inFlight=false }
}
// END MEDIA SUSPENSION GATE
