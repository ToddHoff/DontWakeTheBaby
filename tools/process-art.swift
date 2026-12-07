#!/usr/bin/env swift
// Native macOS CoreGraphics asset processor for Don't Wake The Baby:
// 1. Converts raw 16:9 backgrounds (assets/raw/bg_*.png) -> optimized 1280x720 JPEGs (assets/img/bg_*.jpg)
// 2. Flood-fill removes solid magenta (#FF00FF) chroma background from sprites, despills edges,
//    auto-trims with padding, and scales to crisp 260px transparent PNGs (assets/img/*.png).

import Foundation
import CoreGraphics
import ImageIO
import UniformTypeIdentifiers

let fm = FileManager.default
let root = URL(fileURLWithPath: fm.currentDirectoryPath)
let rawDir = root.appendingPathComponent("assets/raw")
let outDir = root.appendingPathComponent("assets/img")
try? fm.createDirectory(at: outDir, withIntermediateDirectories: true)

func loadRGBA(_ url: URL) -> (w: Int, h: Int, data: [UInt8])? {
    guard let src = CGImageSourceCreateWithURL(url as CFURL, nil),
          let cg = CGImageSourceCreateImageAtIndex(src, 0, nil) else { return nil }
    let w = cg.width, h = cg.height
    var buf = [UInt8](repeating: 0, count: w * h * 4)
    let cs = CGColorSpaceCreateDeviceRGB()
    guard let ctx = CGContext(
        data: &buf, width: w, height: h, bitsPerComponent: 8, bytesPerRow: w * 4,
        space: cs, bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue
    ) else { return nil }
    ctx.draw(cg, in: CGRect(x: 0, y: 0, width: w, height: h))
    return (w, h, buf)
}

func saveJPEG(_ cg: CGImage, to url: URL, quality: CGFloat) {
    guard let dest = CGImageDestinationCreateWithURL(url as CFURL, UTType.jpeg.identifier as CFString, 1, nil) else { return }
    let opts: [CFString: Any] = [kCGImageDestinationLossyCompressionQuality: quality]
    CGImageDestinationAddImage(dest, cg, opts as CFDictionary)
    CGImageDestinationFinalize(dest)
}

func savePNG(_ cg: CGImage, to url: URL) {
    guard let dest = CGImageDestinationCreateWithURL(url as CFURL, UTType.png.identifier as CFString, 1, nil) else { return }
    CGImageDestinationAddImage(dest, cg, nil)
    CGImageDestinationFinalize(dest)
}

func resizeCG(_ cg: CGImage, maxW: Int, maxH: Int) -> CGImage? {
    let sw = CGFloat(cg.width), sh = CGFloat(cg.height)
    let scale = min(CGFloat(maxW) / sw, CGFloat(maxH) / sh, 1.0)
    let nw = max(1, Int((sw * scale).rounded()))
    let nh = max(1, Int((sh * scale).rounded()))
    let cs = CGColorSpaceCreateDeviceRGB()
    guard let ctx = CGContext(
        data: nil, width: nw, height: nh, bitsPerComponent: 8, bytesPerRow: 0,
        space: cs, bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue
    ) else { return nil }
    ctx.interpolationQuality = .high
    ctx.draw(cg, in: CGRect(x: 0, y: 0, width: nw, height: nh))
    return ctx.makeImage()
}

func processBackground(_ file: URL) {
    guard let src = CGImageSourceCreateWithURL(file as CFURL, nil),
          let cg = CGImageSourceCreateImageAtIndex(src, 0, nil),
          let resized = resizeCG(cg, maxW: 1280, maxH: 720) else { return }
    let base = file.deletingPathExtension().lastPathComponent
    let dest = outDir.appendingPathComponent("\(base).jpg")
    saveJPEG(resized, to: dest, quality: 0.78)
    let sz = (try? fm.attributesOfItem(atPath: dest.path)[.size] as? Int) ?? 0
    print(String(format: "  BG  %-18s -> %dx%d  (%.1f KB)", (base + ".jpg") as NSString, resized.width, resized.height, Double(sz) / 1024.0))
}

func processSprite(_ file: URL) {
    guard var img = loadRGBA(file) else { return }
    let w = img.w, h = img.h
    var data = img.data

    // Sample corner background color (expected neon magenta ~ 255, 0, 255)
    let corners = [(2, 2), (w - 3, 2), (2, h - 3), (w - 3, h - 3)]
    var br = 0.0, bg = 0.0, bb = 0.0
    for (cx, cy) in corners {
        let i = (cy * w + cx) * 4
        br += Double(data[i]); bg += Double(data[i + 1]); bb += Double(data[i + 2])
    }
    br /= 4.0; bg /= 4.0; bb /= 4.0

    @inline(__always)
    func bgDist(_ idx: Int) -> Double {
        let dr = Double(data[idx]) - br
        let dg = Double(data[idx + 1]) - bg
        let db = Double(data[idx + 2]) - bb
        return sqrt(dr * dr + dg * dg + db * db)
    }

    // Edge-seeded BFS flood fill so interior colors are never accidentally erased
    var visited = [UInt8](repeating: 0, count: w * h)
    var isBg = [UInt8](repeating: 0, count: w * h)
    var queue = [Int]()
    queue.reserveCapacity(w * h / 2)

    let isWhiteBg = (br > 220 && bg > 220 && bb > 220)
    let seedThresh = isWhiteBg ? 48.0 : 128.0
    func trySeed(_ x: Int, _ y: Int) {
        let p = y * w + x
        if visited[p] == 0 && bgDist(p * 4) < seedThresh {
            visited[p] = 1
            isBg[p] = 1
            queue.append(p)
        }
    }
    for x in 0..<w { trySeed(x, 0); trySeed(x, h - 1) }
    for y in 0..<h { trySeed(0, y); trySeed(w - 1, y) }

    var head = 0
    while head < queue.count {
        let p = queue[head]; head += 1
        let x = p % w, y = p / w
        let nbrs = [(x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)]
        for (nx, ny) in nbrs {
            if nx >= 0 && nx < w && ny >= 0 && ny < h {
                let np = ny * w + nx
                if visited[np] == 0 {
                    visited[np] = 1
                    if bgDist(np * 4) < seedThresh {
                        isBg[np] = 1
                        queue.append(np)
                    }
                }
            }
        }
    }

    // Also remove enclosed neon-magenta holes (e.g. wind-up key, between wings/straps)
    for p in 0..<(w * h) {
        if isBg[p] == 0 {
            let i = p * 4
            let r = Int(data[i]), g = Int(data[i + 1]), b = Int(data[i + 2])
            if r > 185 && b > 185 && g < 120 && (min(r, b) - g) > 95 {
                isBg[p] = 1
            }
        }
    }

    // Soften 2-pixel fringe & despill magenta tint on boundary pixels
    var minX = w, maxX = 0, minY = h, maxY = 0
    for y in 0..<h {
        for x in 0..<w {
            let p = y * w + x
            let i = p * 4
            if isBg[p] == 1 {
                data[i] = 0; data[i + 1] = 0; data[i + 2] = 0; data[i + 3] = 0
            } else {
                // Check if adjacent to background
                var nearBg = false
                for dy in -1...1 where !nearBg {
                    for dx in -1...1 {
                        let nx = x + dx, ny = y + dy
                        if nx >= 0 && nx < w && ny >= 0 && ny < h && isBg[ny * w + nx] == 1 {
                            nearBg = true; break
                        }
                    }
                }
                if nearBg {
                    let d = bgDist(i)
                    let fringeMax = isWhiteBg ? 88.0 : 175.0
                    let fringeMin = isWhiteBg ? 32.0 : 95.0
                    if d < fringeMax {
                        let alpha = max(0.0, min(1.0, (d - fringeMin) / (fringeMax - fringeMin)))
                        let aByte = UInt8((alpha * 255.0).rounded())
                        // Despill magenta fringe by clamping excess R & B toward G when magenta-heavy
                        var r = Double(data[i]), g = Double(data[i + 1]), b = Double(data[i + 2])
                        if !isWhiteBg && r > g + 35 && b > g + 35 {
                            let avg = (r + b) * 0.5
                            let pull = min(1.0, (avg - g) / 140.0) * 0.65
                            r = r * (1 - pull) + g * pull
                            b = b * (1 - pull) + g * pull
                        }
                        data[i] = UInt8((r * alpha).rounded())
                        data[i + 1] = UInt8((g * alpha).rounded())
                        data[i + 2] = UInt8((b * alpha).rounded())
                        data[i + 3] = aByte
                    }
                }
                if data[i + 3] > 20 {
                    if x < minX { minX = x }
                    if x > maxX { maxX = x }
                    if y < minY { minY = y }
                    if y > maxY { maxY = y }
                }
            }
        }
    }

    if minX >= maxX || minY >= maxY { minX = 0; minY = 0; maxX = w - 1; maxY = h - 1 }
    let pad = 8
    let cx = max(0, minX - pad)
    let cy = max(0, minY - pad)
    let cw = min(w - cx, (maxX - minX + 1) + pad * 2)
    let ch = min(h - cy, (maxY - minY + 1) + pad * 2)

    let base = file.deletingPathExtension().lastPathComponent
    let maxDim = (base == "sprite_bough" || base == "sprite_sleigh") ? 480 : 280
    let cs = CGColorSpaceCreateDeviceRGB()
    guard let ctx = CGContext(
        data: &data, width: w, height: h, bitsPerComponent: 8, bytesPerRow: w * 4,
        space: cs, bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue
    ), let full = ctx.makeImage(),
       let cropped = full.cropping(to: CGRect(x: cx, y: cy, width: cw, height: ch)),
       let finalImg = resizeCG(cropped, maxW: maxDim, maxH: maxDim) else { return }

    let dest = outDir.appendingPathComponent("\(base).png")
    savePNG(finalImg, to: dest)
    let sz = (try? fm.attributesOfItem(atPath: dest.path)[.size] as? Int) ?? 0
    print(String(format: "  SPR %-18s -> %dx%d  (%.1f KB)", (base + ".png") as NSString, finalImg.width, finalImg.height, Double(sz) / 1024.0))
}

let cliArgs = Array(CommandLine.arguments.dropFirst())
let files = ((try? fm.contentsOfDirectory(at: rawDir, includingPropertiesForKeys: nil)) ?? [])
    .filter { ["png", "jpg", "jpeg"].contains($0.pathExtension.lowercased()) }
    .filter { cliArgs.isEmpty || cliArgs.contains($0.lastPathComponent) }
    .sorted { $0.lastPathComponent < $1.lastPathComponent }

print("Processing \(files.count) art assets...")
for f in files {
    if f.lastPathComponent.hasPrefix("bg_") { processBackground(f) }
    else { processSprite(f) }
}
print("Done.")
