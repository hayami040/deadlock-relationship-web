// 用 macOS 自带的主体识别抠图：swift tools/cutout.swift 输入.png 输出.png [输入 输出 ...]
import Vision; import CoreImage; import AppKit
let a = Array(CommandLine.arguments.dropFirst()); let ctx = CIContext()
for i in stride(from: 0, to: a.count - 1, by: 2) {
  guard let im = CIImage(contentsOf: URL(fileURLWithPath: a[i])) else { print("读不了", a[i]); continue }
  let h = VNImageRequestHandler(ciImage: im); let r = VNGenerateForegroundInstanceMaskRequest()
  do { try h.perform([r]); guard let o = r.results?.first else { print("没识别到主体", a[i]); continue }
    let b = try o.generateMaskedImage(ofInstances: o.allInstances, from: h, croppedToInstancesExtent: true); let c = CIImage(cvPixelBuffer: b)
    try ctx.writePNGRepresentation(of: c, to: URL(fileURLWithPath: a[i+1]), format: .RGBA8, colorSpace: CGColorSpace(name: CGColorSpace.sRGB)!); print("ok", a[i+1], Int(c.extent.width), Int(c.extent.height)) } catch { print("出错", a[i], error) }
}
