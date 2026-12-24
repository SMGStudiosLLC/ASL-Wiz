import Sill
import SwiftUI

/// A small app that shows every piece in use. Launch arguments pick a screen, for screenshots:
///   -screen weather -look dark
@main struct GalleryApp: App {
    private let screen = UserDefaults.standard.string(forKey: "screen"), look = UserDefaults.standard.string(forKey: "look")
    var body: some Scene {
        WindowGroup {
            Group {
                switch screen {
                case "weather": WeatherScreen()
                case "drive": DriveScreen()
                case "today": TodayScreen()
                case "make": MakeScreen()
                case "controls": NavigationStack { ControlsScreen() }
                case "settings": NavigationStack { SettingsScreen() }
                case "objects": NavigationStack { ObjectsScreen() }
                case "invoices": NavigationStack { InvoicesScreen() }
                default: Home()
                }
            }
            .preferredColorScheme(look == "dark" ? .dark : look == "light" ? .light : nil)
        }
    }
}

struct Home: View {
    var body: some View {
        TabView {
            Tab("Today", systemImage: SillIcon.home.symbol) { NavigationStack { TodayScreen() } }
            Tab("Weather", systemImage: SillIcon.sunCloud.symbol) { WeatherScreen() }
            Tab("Drive", systemImage: SillIcon.navigate.symbol) { DriveScreen() }
            Tab("Make", systemImage: SillIcon.compose.symbol) { MakeScreen() }
            Tab("Pieces", systemImage: SillIcon.grid.symbol) { NavigationStack { SettingsScreen() } }
        }.sillLight(.ember)
    }
}

// MARK: - Weather: the light is the sky, and it follows the hour
struct WeatherScreen: View {
    private let hours: [(String, SillIcon, Int)] = [("Now", .cloud, 21), ("1 PM", .cloud, 22), ("2 PM", .wind, 22), ("3 PM", .wind, 20), ("4 PM", .cloud, 19), ("5 PM", .moon, 18), ("6 PM", .moon, 17)]
    @State private var picked = 0
    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 16) {
                SillInstrument(level: 0.5, padding: 28) {
                    VStack(alignment: .leading, spacing: 22) {
                        HStack(alignment: .top) { SillReadout("**21°** now\nin **Baku**\nfeels **17°**"); SillObject(.sunCloud, size: 96, glow: 0.8) }
                        SillReadout("**Windy** for the next 3 hours", type: .title3)
                        ScrollView(.horizontal) {
                            HStack(spacing: 20) {
                                ForEach(hours.indices, id: \.self) { i in
                                    VStack(spacing: 8) { Text(hours[i].0).font(.caption.weight(.medium)).opacity(0.75); Image(sill: hours[i].1).font(.title3).frame(height: 24); Text("\(hours[i].2)°").font(.body.weight(.medium)).monospacedDigit() }.frame(minWidth: 44)
                                }
                            }.foregroundStyle(.white)
                        }.scrollIndicators(.hidden)
                    }
                }.sillLight(.sky)
                HStack(spacing: 16) {
                    SillPane { SillStat("Wind", value: "34", note: "km/h from the north") }
                    SillPane(level: 0.3) { SillStat("Sunset", value: "17:58", note: "in 5 hours") }.sillLight(.ember)
                }
                SillNotice(.caution, title: "Gusts up to 60 km/h", message: "Bring in anything loose from the balcony before 2 PM.")
            }.padding(16)
        }.sillRoom()
    }
}

// MARK: - Drive: a stage, one card, one sill
struct DriveScreen: View {
    @State private var progress = 0.72
    var body: some View {
        SillStage {
            RouteCanvas().sillLight(.ember)
        } card: {
            SillInstrument(level: 0.3 + 0.4 * progress, lean: 0.8, padding: 22) {
                HStack(spacing: 18) {
                    Image(sill: .turnRight).font(.system(size: 34, weight: .semibold)).foregroundStyle(.white).frame(width: 64, height: 64).background(.white.opacity(0.12), in: RoundedRectangle(cornerRadius: 20, style: .continuous)).accessibilityHidden(true)
                    VStack(alignment: .leading, spacing: 6) {
                        Text("Turn right onto").font(.subheadline).foregroundStyle(.white.opacity(0.72))
                        Text("Sunset Blvd").sillType(.title2).foregroundStyle(.white)
                        HStack(spacing: 12) { SillProgress(progress); Text("350 m").font(.subheadline.weight(.medium)).monospacedDigit().foregroundStyle(.white) }
                    }
                }.accessibilityElement(children: .combine)
            }
        } sill: {
            HStack(spacing: 4) {
                Button("Search", systemImage: SillIcon.search.symbol) {}.frame(width: 56, height: 60)
                VStack(alignment: .leading, spacing: 0) { Text("6:40").font(.headline).monospacedDigit(); Text("18 min").font(.caption).foregroundStyle(.secondary) }
                Spacer(minLength: 0)
                Button("Mute", systemImage: SillIcon.volume.symbol) {}.frame(width: 56, height: 60)
            }.labelStyle(.iconOnly).font(.title3).foregroundStyle(Color.sill.ink).padding(.horizontal, 6).sillGlass()
            Button("End trip") {}.buttonStyle(.sillSolid).controlSize(.large)
        }.sillLight(.ember)
    }
}

struct RouteCanvas: View {
    @Environment(\.sillLight) private var light
    @Environment(\.colorScheme) private var scheme
    var body: some View {
        Canvas { c, s in
            let w = s.width, h = s.height; var road = Path()
            road.move(to: CGPoint(x: w * 0.5, y: h * 1.05)); road.addLine(to: CGPoint(x: w * 0.5, y: h * 0.36)); road.addQuadCurve(to: CGPoint(x: w * 0.68, y: h * 0.22), control: CGPoint(x: w * 0.5, y: h * 0.27)); road.addLine(to: CGPoint(x: w * 1.1, y: h * 0.08))
            for (x, y) in [(0.12, 0.2), (0.86, 0.5), (0.2, 0.62)] { var p = Path(); p.move(to: CGPoint(x: w * x - w, y: h * y)); p.addLine(to: CGPoint(x: w * x + w, y: h * (y - 0.16))); c.stroke(p, with: .color(Color.sill.pane), lineWidth: 26) }
            c.stroke(road, with: .color(Color.sill.line), style: .init(lineWidth: 118, lineJoin: .round)); c.stroke(road, with: .color(Color.sill.pane), style: .init(lineWidth: 116, lineJoin: .round))
            var g = c; g.addFilter(.shadow(color: light.beam.opacity(0.9), radius: 14)); g.stroke(road, with: .color(light.beam), style: .init(lineWidth: 12, lineCap: .round, lineJoin: .round))
            var a = Path(); let p = CGPoint(x: w * 0.5, y: h * 0.42); a.move(to: CGPoint(x: p.x, y: p.y - 26)); a.addLine(to: CGPoint(x: p.x + 22, y: p.y + 20)); a.addLine(to: CGPoint(x: p.x, y: p.y + 11)); a.addLine(to: CGPoint(x: p.x - 22, y: p.y + 20)); a.closeSubpath()
            g.stroke(a, with: .color(.white), style: .init(lineWidth: 13, lineJoin: .round)); c.fill(a, with: .color(light.core))
        }.background(Color.sill.room).accessibilityLabel("Map. Your route turns right onto Sunset Blvd.")
    }
}

// MARK: - Today: an assistant that shows its work
struct TodayScreen: View {
    @State private var text = ""
    @State private var toast: SillToast?
    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 24) {
                SillReadout("Good morning, **Ana**. Dinner is at **7:30** and you still need **a table**.").padding(.horizontal, 4)
                SillPane(level: 0.42, pulse: .work) {
                    VStack(alignment: .leading, spacing: 18) {
                        Text("Finding a table for four").sillType(.title3)
                        SillSteps([.init(id: 1, "Read your notes about dinner", .done, note: "2s"), .init(id: 2, "Checked who eats what", .done, note: "1s"), .init(id: 3, "Calling Lupa on 5th", .now), .init(id: 4, "Send everyone the address", .next)])
                        HStack { Button("Take over") {}.buttonStyle(.sillQuiet); Button("Stop") {}.buttonStyle(.sillPlain) }.controlSize(.small)
                    }
                }.sillLight(.iris)
                VStack(alignment: .leading, spacing: 10) {
                    Text("You could also").font(.headline).padding(.leading, 6)
                    SillChoice("Plan ahead for birthdays", object: .gift) { toast = SillToast("Added to Sunday", icon: .checkCircle, action: "Undo") {} }
                    SillChoice("Find concerts I would love", object: .ticket) {}
                    SillChoice("Help me learn a language", object: .chat) {}
                }
            }.padding(16).padding(.top, 8)
        }
        .safeAreaInset(edge: .bottom) { SillPrompt("Ask or describe anything", text: $text, attach: {}) { text = "" }.padding(.horizontal, 12).padding(.bottom, 6) }
        .sillRoom().sillToast($toast).sillLight(.ember)
    }
}

// MARK: - Make: building something by describing it
struct MakeScreen: View {
    @State private var text = ""
    var body: some View {
        VStack(spacing: 0) {
            Spacer()
            SillObject(.toolbox, size: 128, glow: 0.8).padding(.bottom, 20)
            Text("What should we make?").sillType(.title1).foregroundStyle(Color.sill.ink)
            Text("Say it the way you would tell a friend.").font(.title3).foregroundStyle(Color.sill.inkSoft).padding(.top, 8)
            Spacer()
            ScrollView(.horizontal) { HStack { ForEach(["A tip jar for my band", "Chore chart", "Club sign-up"], id: \.self) { s in Button(s) { text = s }.buttonStyle(.sillQuiet).controlSize(.small) } }.padding(.horizontal, 16) }.scrollIndicators(.hidden).padding(.bottom, 12)
            SillPrompt("A page where people can...", text: $text, attach: {}) {}.padding(.horizontal, 12).padding(.bottom, 8)
        }
        .multilineTextAlignment(.center).frame(maxWidth: .infinity).sillRoom().sillLight(.iris)
    }
}

// MARK: - Invoices: keeping track of things, in a native list with swipe actions
struct Invoice: Identifiable, Equatable {
    let id: Int, who: String, left: Int, amount: Double
    var due: String { left < 0 ? "\(-left) days late" : "In \(left) days" }
}

struct InvoicesScreen: View {
    @State private var bills = [Invoice(id: 1042, who: "Northwind", left: -18, amount: 3200), Invoice(id: 1047, who: "Marlow and Co", left: -4, amount: 1150), Invoice(id: 1051, who: "Fern Studio", left: 3, amount: 980), Invoice(id: 1052, who: "Harbor Books", left: 9, amount: 2400), Invoice(id: 1053, who: "Ito Ceramics", left: 16, amount: 640)]
    @State private var toast: SillToast?

    private func money(_ value: Double) -> String { value.formatted(.currency(code: "USD").precision(.fractionLength(0))) }
    private var total: Double { bills.reduce(0) { $0 + $1.amount } }
    private var late: Double { bills.filter { $0.left < 0 }.reduce(0) { $0 + $1.amount } }

    var body: some View {
        List {
            Section {
                VStack(alignment: .leading, spacing: 24) {
                    SillReadout(late > 0 ? "You are owed **\(money(total))**. **\(money(late))** of it is **late**." : "You are owed **\(money(total))**. None of it is **late**.")
                    if let first = bills.first { next(first) }
                }
            }.listRowInsets(EdgeInsets()).listRowBackground(Color.clear).listRowSeparator(.hidden)
            Section("Who owes you") {
                ForEach(bills) { bill in
                    SillRow(LocalizedStringKey(bill.who), detail: LocalizedStringKey("Invoice \(String(bill.id))")) {
                        VStack(alignment: .trailing, spacing: 2) {
                            Text(money(bill.amount)).monospacedDigit().foregroundStyle(Color.sill.ink)
                            SillStatus(bill.left < 0 ? .caution : .info, LocalizedStringKey(bill.due))
                        }
                    }
                    .swipeActions(edge: .trailing, allowsFullSwipe: true) { Button("Paid", systemImage: SillIcon.check.symbol) { paid(bill) }.tint(SillLight.good.beam) }
                    .contextMenu { Button("Mark as paid", systemImage: SillIcon.check.symbol) { paid(bill) } }
                }
            }
        }
        .sillList().navigationBarTitleDisplayMode(.inline).sillToast($toast).sillLight(.tide)
    }

    private func next(_ bill: Invoice) -> some View {
        SillPane(level: bill.left < 0 ? 0.22 + 0.5 * late / max(total, 1) : 0.45) {
            VStack(alignment: .leading, spacing: 20) {
                Text(bill.left < 0 ? "\(bill.who) is \(-bill.left) days late with \(money(bill.amount))" : "Nothing needs you today").sillType(.title3).foregroundStyle(Color.sill.ink)
                if bill.left < 0 { Button("Remind \(bill.who)") { toast = SillToast("Reminder sent to \(bill.who)", icon: .checkCircle, action: "Undo") {} }.buttonStyle(.sillSolid) }
            }
        }.sillLight(bill.left < 0 ? .caution : .good).padding(.bottom, 20)
    }

    private func paid(_ bill: Invoice) {
        let before = bills
        withAnimation(.sill.settle) { bills.removeAll { $0.id == bill.id } }
        toast = SillToast("\(bill.who) paid \(money(bill.amount))", icon: .checkCircle, action: "Undo") { withAnimation(.sill.settle) { bills = before } }
    }
}

// MARK: - Settings: native list, system behavior
struct SettingsScreen: View {
    @State private var sleep = true
    @State private var quiet = false
    var body: some View {
        List {
            Section { NavigationLink { ObjectsScreen() } label: { SillRow("Objects", object: .palette, value: "\(SillObjectName.allCases.count)") }; NavigationLink { ControlsScreen() } label: { SillRow("Controls", object: .gamepad) }; NavigationLink { InvoicesScreen() } label: { SillRow("Invoices", object: .cash) } }
            Section("Your things") {
                SillRow("Email", object: .envelope, value: "Connect"); SillRow("Calendar", detail: "Next: dentist at 9:00", object: .calendar, value: "On"); SillRow("Passwords", object: .lock, value: "12"); SillRow("Health", object: .heart, value: "Connect")
            }
            Section("Tonight") {
                Toggle(isOn: $sleep) { SillRow("Sleep mode", object: .moon) }; Toggle(isOn: $quiet) { SillRow("Quiet replies", icon: .bellOff) }
            }
        }.sillList().navigationTitle("Customize").sillLight(.ember)
    }
}

struct ControlsScreen: View {
    @State private var value = 0.64
    @State private var on = true
    @State private var view = 1
    @State private var guests = 2
    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 24) {
                HStack { Button("Start driving") {}.buttonStyle(.sillSolid); Button("Later") {}.buttonStyle(.sillQuiet) }.controlSize(.large)
                HStack { Button("New task", systemImage: SillIcon.plus.symbol) {}.buttonStyle(.sillSolid); Button("Share", systemImage: SillIcon.share.symbol) {}.buttonStyle(.sillQuiet); Button("Skip") {}.buttonStyle(.sillPlain) }
                HStack { Button("Save") {}.buttonStyle(.sillSolid).sillBusy(true); Button("Delete") {}.buttonStyle(.sillAlert); Button("Off") {}.buttonStyle(.sillQuiet).disabled(true) }.controlSize(.small)
                SillPane {
                    VStack(spacing: 18) {
                        Toggle("Sleep mode", isOn: $on)
                        Slider(value: $value) { Text("Brightness") }
                        Picker("View", selection: $view) { Text("Day").tag(0); Text("Week").tag(1); Text("Month").tag(2) }.pickerStyle(.segmented)
                        Stepper("Guests: \(guests)", value: $guests, in: 1 ... 12)
                    }
                }
                HStack(spacing: 20) { SillRing(value) { Text(value, format: .percent.precision(.fractionLength(0))).font(.subheadline.weight(.medium)) }; SillStat("This week", value: "42.6 km", note: "6 more than last week") }
                SillPane { VStack(alignment: .leading, spacing: 18) { SillReadout("You drove **9.4 km** on **Friday**", type: .title3); SillBars([.init("Mon", 4.2), .init("Tue", 6.1), .init("Wed", 3.3), .init("Thu", 5.8), .init("Fri", 9.4), .init("Sat", 2.1), .init("Sun", 1.2)], lit: "Fri", unit: " km") } }
                VStack(alignment: .leading, spacing: 10) { SillStatus(.good, "Backed up"); SillStatus(.caution, "Low battery", boxed: true); SillStatus(.alert, "Offline", boxed: true) }
                ScrollView(.horizontal) { HStack(spacing: 14) { ForEach(SillLight.all) { l in SillInstrument(level: 0.6, padding: 14) { Text(l.id).font(.subheadline.weight(.medium)).foregroundStyle(.white).frame(width: 76, height: 110, alignment: .topLeading) }.sillLight(l).fixedSize() } }.padding(.vertical, 30) }.scrollIndicators(.hidden).scrollClipDisabled()
                SillEmpty(.package, title: "Nothing on the way", message: "Orders show up here the moment a shop sends them.") { Button("Track a parcel") {}.buttonStyle(.sillSolid) }
            }.padding(20)
        }.sillRoom().navigationTitle("Controls").navigationBarTitleDisplayMode(.inline).sillLight(.ember)
    }
}

struct ObjectsScreen: View {
    @State private var light = SillLight.ember
    var body: some View {
        ScrollView {
            LazyVGrid(columns: [GridItem(.adaptive(minimum: 84), spacing: 12)], spacing: 20) { ForEach(SillObjectName.allCases, id: \.self) { o in VStack(spacing: 8) { SillObject(o, size: 60, glow: 0.8); Text(o.rawValue).font(.caption).foregroundStyle(Color.sill.inkSoft) } } }.padding(16)
        }
        .safeAreaInset(edge: .bottom) { HStack(spacing: 0) { ForEach(SillLight.all) { l in Button(l.id) { light = l }.labelStyle(.iconOnly).foregroundStyle(.clear).frame(width: 36, height: 48).overlay { Circle().fill(l.beam).frame(width: light == l ? 26 : 18) }.contentShape(.rect).accessibilityAddTraits(light == l ? .isSelected : []) } }.padding(.horizontal, 10).sillGlass().animation(.sill.quick, value: light) }
        .sillRoom().navigationTitle("Objects").sillLight(light)
    }
}
