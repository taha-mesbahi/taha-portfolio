import CoreGraphics
import Foundation
// Numéro de la fenêtre principale d'AirCard
let list = CGWindowListCopyWindowInfo([.optionOnScreenOnly, .excludeDesktopElements], kCGNullWindowID) as? [[String: Any]] ?? []
let mine = list.filter { ($0[kCGWindowOwnerName as String] as? String) == "AirCard" && ($0[kCGWindowLayer as String] as? Int) == 0 }
let best = mine.max { a, b in
    func area(_ w: [String: Any]) -> Double { let r = w[kCGWindowBounds as String] as? [String: Double] ?? [:]; return (r["Width"] ?? 0) * (r["Height"] ?? 0) }
    return area(a) < area(b)
}
if let n = best?[kCGWindowNumber as String] as? Int { print(n) }
