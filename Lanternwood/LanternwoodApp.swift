import SwiftUI
import UIKit

@main
struct LanternwoodApp:App {
    @UIApplicationDelegateAdaptor(LumisAppDelegate.self) private var appDelegate
    var body:some Scene {
        WindowGroup { ContentView() }
    }
}

final class LumisAppDelegate:NSObject,UIApplicationDelegate {
    func application(_ application:UIApplication,supportedInterfaceOrientationsFor window:UIWindow?) -> UIInterfaceOrientationMask { .landscape }
}
