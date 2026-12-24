import Sill
import SwiftUI

@main struct AppNameApp: App {
    var body: some Scene {
        WindowGroup {
            TabView {
                Tab("Today", systemImage: SillIcon.home.symbol) { NavigationStack { TodayView() } }
                Tab("Find", systemImage: SillIcon.search.symbol) { NavigationStack { SillEmpty(.magnifier, title: "Nothing saved yet", message: "Things you look for show up here.") { Button("Look around") {}.buttonStyle(.sillSolid) }.sillRoom() } }
            }.sillLight(.ember)
        }
    }
}

struct TodayView: View {
    private let lights: [SillLight] = [.ember, .tide, .iris, .leaf, .sky, .rose]
    @State private var n = 0

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: SillSpace.s6) {
                SillReadout("This is **your first screen**. Say **one thing** here, as a sentence.").padding(.horizontal, 4)
                SillPane(level: 0.45) {
                    VStack(alignment: .leading, spacing: SillSpace.s4) {
                        Text("The next thing to do goes here").sillType(.title3)
                        Text("The light says how much, how soon, or how far along. Set it to something real.").foregroundStyle(Color.sill.inkSoft)
                        Button("Try another light") { withAnimation(.sill.swell) { n += 1 } }.buttonStyle(.sillSolid)
                    }
                }.sillLight(lights[n % lights.count])
                SillPane(padding: SillSpace.s4) {
                    VStack(spacing: SillSpace.s3) {
                        SillRow("Something people keep", object: .book, value: "3 new")
                        SillRow("Something to remember", detail: "Next one at 5:30", object: .bell)
                    }
                }
            }.padding(16)
        }.sillRoom()
    }
}

#Preview { NavigationStack { TodayView() }.sillLight(.ember) }
