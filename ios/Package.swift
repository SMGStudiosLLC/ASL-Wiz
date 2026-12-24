// swift-tools-version: 6.0
import PackageDescription

let package = Package(
    name: "Sill",
    platforms: [.iOS(.v18)],
    products: [.library(name: "Sill", targets: ["Sill"])],
    targets: [
        .target(name: "Sill", resources: [.process("Resources")]),
        .testTarget(name: "SillTests", dependencies: ["Sill"]),
    ]
)
