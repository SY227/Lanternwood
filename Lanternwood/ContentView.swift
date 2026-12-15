import SwiftUI

/// Uses the shipped, offline game inside the native landscape host.
struct ContentView:View {
    var body:some View {
        LumisGameHost()
            .ignoresSafeArea()
            .statusBarHidden(true)
    }
}

#Preview { ContentView() }
