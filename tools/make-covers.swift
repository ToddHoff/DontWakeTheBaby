#!/usr/bin/env swift
// Generates high-CTR, exact-size Playgama store covers built 100% from Don't Wake The Baby's real in-game Christmas Edition art:
// - covers/cover_landscape.png (1920x1080)
// - covers/cover_square.png    (800x800)
// - covers/cover_portrait.png  (1080x1920)

import Foundation
import CoreGraphics
import CoreText
import ImageIO
import AppKit
import UniformTypeIdentifiers

let fm = FileManager.default
let root = URL(fileURLWithPath: fm.currentDirectoryPath)
let imgDir = root.appendingPathComponent("assets/img")
let outDir = root.appendingPathComponent("covers")
try? fm.createDirectory(at: outDir, withIntermediateDirectories: true)

func loadImg(_ name: String) -> CGImage {
    let url = imgDir.appendingPathComponent(name)
    guard let src = CGImageSourceCreateWithURL(url as CFURL, nil),
          let cg = CGImageSourceCreateImageAtIndex(src, 0, nil) else {
        fputs("Missing asset: \(url.path)\n", stderr)
        exit(1)
    }
    return cg
}

func savePNG(_ cg: CGImage, to url: URL) {
    guard let dest = CGImageDestinationCreateWithURL(url as CFURL, UTType.png.identifier as CFString, 1, nil) else { exit(1) }
    CGImageDestinationAddImage(dest, cg, nil)
    CGImageDestinationFinalize(dest)
}

let bgChristmas = loadImg("bg_christmas.jpg")
let sprBaby = loadImg("baby_sleep.png")
let sprPillow = loadImg("sprite_pillow.png")
let sprSanta = loadImg("sprite_santa.png")
let sprReindeer = loadImg("sprite_reindeer.png")
let sprSnowman = loadImg("sprite_snowman.png")
let sprGift = loadImg("sprite_gift.png")
let sprTeddy = loadImg("sprite_teddy.png")

func drawCoverFit(_ ctx: CGContext, img: CGImage, w: CGFloat, h: CGFloat, shiftX: CGFloat = 0, shiftY: CGFloat = 0) {
    let iw = CGFloat(img.width), ih = CGFloat(img.height)
    let sc = max(w / iw, h / ih)
    let dw = iw * sc, dh = ih * sc
    let dx = (w - dw) * 0.5 + shiftX
    let dy = (h - dh) * 0.5 + shiftY
    ctx.draw(img, in: CGRect(x: dx, y: dy, width: dw, height: dh))
}

func drawSprite(_ ctx: CGContext, img: CGImage, cx: CGFloat, cy: CGFloat, targetH: CGFloat, rotDeg: CGFloat = 0, flipX: Bool = false, shadowBlur: CGFloat = 18) {
    let aspect = CGFloat(img.width) / max(1, CGFloat(img.height))
    let dw = targetH * aspect
    let dh = targetH
    ctx.saveGState()
    ctx.translateBy(x: cx, y: cy)
    ctx.rotate(by: rotDeg * .pi / 180.0)
    if flipX { ctx.scaleBy(x: -1, y: 1) }
    if shadowBlur > 0 {
        ctx.setShadow(offset: CGSize(width: 0, height: -shadowBlur * 0.35), blur: shadowBlur, color: CGColor(red: 0.08, green: 0.03, blue: 0.02, alpha: 0.68))
    }
    ctx.draw(img, in: CGRect(x: -dw * 0.5, y: -dh * 0.5, width: dw, height: dh))
    ctx.restoreGState()
}

// Plush crimson-and-gold velvet sleigh cradle (front hull + golden runners + holly sprig)
// Drawn right around our real illustrated sprite_pillow.png so it matches Tale 1 in-game!
func drawSleighBack(_ ctx: CGContext, cx: CGFloat, cy: CGFloat, scale: CGFloat) {
    let ink = CGColor(red: 0.169, green: 0.110, blue: 0.095, alpha: 1.0)
    ctx.saveGState()
    ctx.translateBy(x: cx, y: cy)
    ctx.scaleBy(x: scale, y: scale)
    ctx.setShadow(offset: CGSize(width: 0, height: -10), blur: 20, color: CGColor(red: 0.06, green: 0.02, blue: 0.02, alpha: 0.65))

    // Golden sleigh runners peeking underneath
    let runner = CGMutablePath()
    runner.move(to: CGPoint(x: -118, y: -42))
    runner.addQuadCurve(to: CGPoint(x: -148, y: -6), control: CGPoint(x: -146, y: -40))
    runner.addQuadCurve(to: CGPoint(x: -130, y: 2), control: CGPoint(x: -144, y: 8))
    runner.move(to: CGPoint(x: -120, y: -42))
    runner.addLine(to: CGPoint(x: 118, y: -42))
    runner.addQuadCurve(to: CGPoint(x: 148, y: -6), control: CGPoint(x: 146, y: -40))
    runner.addQuadCurve(to: CGPoint(x: 130, y: 2), control: CGPoint(x: 144, y: 8))
    // Struts connecting hull to runners
    runner.move(to: CGPoint(x: -64, y: -42)); runner.addLine(to: CGPoint(x: -56, y: -12))
    runner.move(to: CGPoint(x: 64, y: -42));  runner.addLine(to: CGPoint(x: 56, y: -12))

    ctx.setLineCap(.round)
    ctx.setLineJoin(.round)
    ctx.setStrokeColor(ink)
    ctx.setLineWidth(14)
    ctx.addPath(runner)
    ctx.strokePath()
    ctx.setStrokeColor(CGColor(red: 1.0, green: 0.82, blue: 0.28, alpha: 1.0))
    ctx.setLineWidth(8)
    ctx.addPath(runner)
    ctx.strokePath()

    // High curved crimson velvet backrest behind pillow & baby
    let back = CGMutablePath()
    back.move(to: CGPoint(x: -115, y: -14))
    back.addQuadCurve(to: CGPoint(x: -124, y: 58), control: CGPoint(x: -136, y: 26))
    back.addQuadCurve(to: CGPoint(x: -80, y: 42), control: CGPoint(x: -102, y: 66))
    back.addQuadCurve(to: CGPoint(x: 80, y: 42), control: CGPoint(x: 0, y: 18))
    back.addQuadCurve(to: CGPoint(x: 124, y: 58), control: CGPoint(x: 102, y: 66))
    back.addQuadCurve(to: CGPoint(x: 115, y: -14), control: CGPoint(x: 136, y: 26))
    back.closeSubpath()

    ctx.setFillColor(CGColor(red: 0.56, green: 0.08, blue: 0.14, alpha: 1.0))
    ctx.setStrokeColor(ink)
    ctx.setLineWidth(6)
    ctx.addPath(back)
    ctx.drawPath(using: .fillStroke)
    ctx.restoreGState()
}

func drawSleighFront(_ ctx: CGContext, cx: CGFloat, cy: CGFloat, scale: CGFloat) {
    let ink = CGColor(red: 0.169, green: 0.110, blue: 0.095, alpha: 1.0)
    let cs = CGColorSpaceCreateDeviceRGB()
    ctx.saveGState()
    ctx.translateBy(x: cx, y: cy)
    ctx.scaleBy(x: scale, y: scale)

    // Front curved sleigh hull
    let hull = CGMutablePath()
    hull.move(to: CGPoint(x: -114, y: 18))
    hull.addQuadCurve(to: CGPoint(x: 0, y: 6), control: CGPoint(x: -55, y: 2))
    hull.addQuadCurve(to: CGPoint(x: 114, y: 18), control: CGPoint(x: 55, y: 2))
    hull.addQuadCurve(to: CGPoint(x: 92, y: -26), control: CGPoint(x: 112, y: -16))
    hull.addQuadCurve(to: CGPoint(x: -92, y: -26), control: CGPoint(x: 0, y: -34))
    hull.addQuadCurve(to: CGPoint(x: -114, y: 18), control: CGPoint(x: -112, y: -16))
    hull.closeSubpath()

    ctx.saveGState()
    ctx.addPath(hull)
    ctx.clip()
    if let grad = CGGradient(colorsSpace: cs, colors: [
        CGColor(red: 0.90, green: 0.16, blue: 0.22, alpha: 1.0),
        CGColor(red: 0.68, green: 0.08, blue: 0.14, alpha: 1.0),
        CGColor(red: 0.48, green: 0.05, blue: 0.10, alpha: 1.0)
    ] as CFArray, locations: [0.0, 0.55, 1.0]) {
        ctx.drawLinearGradient(grad, start: CGPoint(x: 0, y: 22), end: CGPoint(x: 0, y: -34), options: [])
    }
    ctx.restoreGState()

    ctx.setStrokeColor(ink)
    ctx.setLineWidth(6)
    ctx.setLineJoin(.round)
    ctx.addPath(hull)
    ctx.strokePath()

    // Golden scalloped rim along the top of the front hull
    let rim = CGMutablePath()
    rim.move(to: CGPoint(x: -110, y: 15))
    rim.addQuadCurve(to: CGPoint(x: 0, y: 4), control: CGPoint(x: -54, y: 0))
    rim.addQuadCurve(to: CGPoint(x: 110, y: 15), control: CGPoint(x: 54, y: 0))
    ctx.setStrokeColor(CGColor(red: 1.0, green: 0.85, blue: 0.30, alpha: 1.0))
    ctx.setLineWidth(7)
    ctx.setLineCap(.round)
    ctx.addPath(rim)
    ctx.strokePath()

    // Decorative gold filigree swirl on the sleigh side
    let swirl = CGMutablePath()
    swirl.move(to: CGPoint(x: -76, y: -10))
    swirl.addQuadCurve(to: CGPoint(x: -36, y: -10), control: CGPoint(x: -56, y: -22))
    swirl.move(to: CGPoint(x: 36, y: -10))
    swirl.addQuadCurve(to: CGPoint(x: 76, y: -10), control: CGPoint(x: 56, y: -22))
    ctx.setStrokeColor(CGColor(red: 1.0, green: 0.84, blue: 0.32, alpha: 0.9))
    ctx.setLineWidth(3.5)
    ctx.addPath(swirl)
    ctx.strokePath()

    // Festive holly leaves + bright red berries right in the center!
    func drawHollyLeaf(angle: CGFloat) {
        ctx.saveGState()
        ctx.translateBy(x: 0, y: -8)
        ctx.rotate(by: angle)
        let leaf = CGMutablePath()
        leaf.move(to: CGPoint(x: 0, y: 0))
        leaf.addQuadCurve(to: CGPoint(x: 24, y: 6), control: CGPoint(x: 11, y: 12))
        leaf.addQuadCurve(to: CGPoint(x: 0, y: 0), control: CGPoint(x: 11, y: -8))
        leaf.closeSubpath()
        ctx.setFillColor(CGColor(red: 0.14, green: 0.58, blue: 0.26, alpha: 1.0))
        ctx.setStrokeColor(ink)
        ctx.setLineWidth(3.2)
        ctx.addPath(leaf)
        ctx.drawPath(using: .fillStroke)
        ctx.restoreGState()
    }
    drawHollyLeaf(angle: 0.25)
    drawHollyLeaf(angle: .pi - 0.25)
    drawHollyLeaf(angle: -0.55)
    drawHollyLeaf(angle: .pi + 0.55)

    for (bx, by) in [(-6.0, -7.0), (6.0, -7.0), (0.0, -13.0)] {
        ctx.setFillColor(CGColor(red: 0.96, green: 0.16, blue: 0.22, alpha: 1.0))
        ctx.setStrokeColor(ink)
        ctx.setLineWidth(2.6)
        ctx.addEllipse(in: CGRect(x: bx - 5.5, y: by - 5.5, width: 11, height: 11))
        ctx.drawPath(using: .fillStroke)
        ctx.setFillColor(CGColor(red: 1.0, green: 0.82, blue: 0.84, alpha: 0.9))
        ctx.fillEllipse(in: CGRect(x: bx - 2.5, y: by + 0.5, width: 3.2, height: 3.2))
    }

    ctx.restoreGState()
}

// Cozy plush Santa Hat perched on the sleeping baby's head!
func drawSantaHat(_ ctx: CGContext, cx: CGFloat, cy: CGFloat, scale: CGFloat) {
    let ink = CGColor(red: 0.169, green: 0.110, blue: 0.095, alpha: 1.0)
    let cs = CGColorSpaceCreateDeviceRGB()
    ctx.saveGState()
    ctx.translateBy(x: cx, y: cy)
    ctx.rotate(by: 0.14)
    ctx.scaleBy(x: scale, y: scale)
    ctx.setShadow(offset: CGSize(width: 0, height: -4), blur: 10, color: CGColor(red: 0.08, green: 0.03, blue: 0.02, alpha: 0.45))

    // Crimson curved velvet cone draping playfully to the right
    let cone = CGMutablePath()
    cone.move(to: CGPoint(x: -36, y: -4))
    cone.addCurve(to: CGPoint(x: 42, y: 12), control1: CGPoint(x: -24, y: 46), control2: CGPoint(x: 24, y: 46))
    cone.addQuadCurve(to: CGPoint(x: 48, y: -12), control: CGPoint(x: 52, y: 2))
    cone.addQuadCurve(to: CGPoint(x: 26, y: 10), control: CGPoint(x: 34, y: -8))
    cone.addQuadCurve(to: CGPoint(x: 34, y: -4), control: CGPoint(x: 34, y: 4))
    cone.closeSubpath()

    ctx.saveGState()
    ctx.addPath(cone)
    ctx.clip()
    if let grad = CGGradient(colorsSpace: cs, colors: [
        CGColor(red: 0.96, green: 0.22, blue: 0.26, alpha: 1.0),
        CGColor(red: 0.78, green: 0.09, blue: 0.14, alpha: 1.0)
    ] as CFArray, locations: [0.0, 1.0]) {
        ctx.drawLinearGradient(grad, start: CGPoint(x: -10, y: 42), end: CGPoint(x: 36, y: -12), options: [])
    }
    ctx.restoreGState()

    ctx.setStrokeColor(ink)
    ctx.setLineWidth(5.0)
    ctx.setLineJoin(.round)
    ctx.addPath(cone)
    ctx.strokePath()

    // Fluffy white pom-pom at the dangling tip
    ctx.setFillColor(CGColor(red: 1.0, green: 0.99, blue: 0.97, alpha: 1.0))
    ctx.setStrokeColor(ink)
    ctx.setLineWidth(4.5)
    ctx.addEllipse(in: CGRect(x: 36, y: -25, width: 23, height: 23))
    ctx.drawPath(using: .fillStroke)

    // Fluffy scalloped white fur brim across the forehead
    let brim = CGMutablePath()
    brim.addRoundedRect(in: CGRect(x: -42, y: -14, width: 82, height: 19), cornerWidth: 9.5, cornerHeight: 9.5)
    ctx.setFillColor(CGColor(red: 1.0, green: 0.99, blue: 0.97, alpha: 1.0))
    ctx.setStrokeColor(ink)
    ctx.setLineWidth(4.8)
    ctx.addPath(brim)
    ctx.drawPath(using: .fillStroke)

    // Subtle soft highlight on the brim
    ctx.setFillColor(CGColor(red: 0.90, green: 0.94, blue: 1.0, alpha: 0.55))
    ctx.fillEllipse(in: CGRect(x: -32, y: -12, width: 62, height: 5))

    ctx.restoreGState()
}

// 6-point crystalline snowflakes + glowing bokeh snow (skips baby's face so snow frames the scene cleanly)
func drawSnowflakes(_ ctx: CGContext, w: CGFloat, h: CGFloat, count: Int, scale: CGFloat, avoidCenter: CGPoint, avoidRadius: CGFloat) {
    ctx.saveGState()
    for i in 0..<count {
        let seed1 = CGFloat((i * 73 + 19) % 100) / 100.0
        let seed2 = CGFloat((i * 41 + 37) % 100) / 100.0
        let x = w * (0.03 + 0.94 * seed1)
        let y = h * (0.06 + 0.90 * seed2)
        if hypot(x - avoidCenter.x, y - avoidCenter.y) < avoidRadius { continue }
        let size = (6.0 + CGFloat((i * 17) % 14)) * scale
        let alpha = 0.55 + 0.40 * CGFloat((i * 29) % 10) / 10.0

        if i % 3 == 0 {
            // 6-point crystalline snowflake
            ctx.saveGState()
            ctx.translateBy(x: x, y: y)
            ctx.rotate(by: CGFloat(i) * 0.4)
            ctx.setStrokeColor(CGColor(red: 1.0, green: 1.0, blue: 1.0, alpha: alpha))
            ctx.setLineWidth(max(1.6, size * 0.13))
            ctx.setLineCap(.round)
            ctx.setShadow(offset: .zero, blur: size * 0.6, color: CGColor(red: 0.72, green: 0.90, blue: 1.0, alpha: 0.75))
            for k in 0..<6 {
                let a = CGFloat(k) * .pi / 3.0
                let ex = cos(a) * size, ey = sin(a) * size
                ctx.move(to: .zero)
                ctx.addLine(to: CGPoint(x: ex, y: ey))
                let bx = cos(a) * size * 0.62, by = sin(a) * size * 0.62
                let bLen = size * 0.32
                ctx.move(to: CGPoint(x: bx, y: by))
                ctx.addLine(to: CGPoint(x: bx + cos(a + 0.65) * bLen, y: by + sin(a + 0.65) * bLen))
                ctx.move(to: CGPoint(x: bx, y: by))
                ctx.addLine(to: CGPoint(x: bx + cos(a - 0.65) * bLen, y: by + sin(a - 0.65) * bLen))
            }
            ctx.strokePath()
            ctx.restoreGState()
        } else {
            // Glowing snow dot
            let r = size * 0.45
            ctx.setShadow(offset: .zero, blur: r * 1.4, color: CGColor(red: 0.80, green: 0.94, blue: 1.0, alpha: 0.65))
            ctx.setFillColor(CGColor(red: 1.0, green: 1.0, blue: 1.0, alpha: alpha * 0.85))
            ctx.fillEllipse(in: CGRect(x: x - r, y: y - r, width: r * 2, height: r * 2))
        }
    }
    ctx.restoreGState()
}

func drawBurst(_ ctx: CGContext, cx: CGFloat, cy: CGFloat, rOuter: CGFloat, rInner: CGFloat, points: Int, fill: CGColor, stroke: CGColor, lineW: CGFloat) {
    ctx.saveGState()
    ctx.translateBy(x: cx, y: cy)
    let path = CGMutablePath()
    for i in 0..<(points * 2) {
        let a = CGFloat(i) * .pi / CGFloat(points)
        let r = i % 2 == 0 ? rOuter : rInner
        let pt = CGPoint(x: cos(a) * r, y: sin(a) * r)
        if i == 0 { path.move(to: pt) } else { path.addLine(to: pt) }
    }
    path.closeSubpath()
    ctx.setFillColor(fill)
    ctx.setStrokeColor(stroke)
    ctx.setLineWidth(lineW)
    ctx.setLineJoin(.round)
    ctx.addPath(path)
    ctx.drawPath(using: .fillStroke)
    ctx.restoreGState()
}

func drawMotionSwipe(_ ctx: CGContext, p0: CGPoint, ctrl: CGPoint, p1: CGPoint, width: CGFloat) {
    ctx.saveGState()
    ctx.setLineCap(.round)
    ctx.setStrokeColor(CGColor(red: 1.0, green: 0.96, blue: 0.72, alpha: 0.88))
    ctx.setLineWidth(width)
    ctx.setShadow(offset: .zero, blur: width * 0.7, color: CGColor(red: 1.0, green: 0.85, blue: 0.25, alpha: 0.9))
    ctx.move(to: p0)
    ctx.addQuadCurve(to: p1, control: ctrl)
    ctx.strokePath()
    ctx.setStrokeColor(CGColor(red: 1.0, green: 1.0, blue: 1.0, alpha: 0.95))
    ctx.setLineWidth(width * 0.45)
    ctx.move(to: p0)
    ctx.addQuadCurve(to: p1, control: ctrl)
    ctx.strokePath()
    ctx.restoreGState()
}

func drawOutlinedText(_ ctx: CGContext, text: String, cx: CGFloat, baselineY: CGFloat, fontSize: CGFloat, strokeWidth: CGFloat, fillColor: NSColor, rotDeg: CGFloat = 0) {
    let font = NSFont(name: "Arial-Black", size: fontSize)
        ?? NSFont(name: "AvenirNext-Heavy", size: fontSize)
        ?? NSFont.systemFont(ofSize: fontSize, weight: .black)
    let inkColor = NSColor(calibratedRed: 0.169, green: 0.110, blue: 0.095, alpha: 1.0)

    let strokeAttrs: [NSAttributedString.Key: Any] = [
        .font: font,
        .strokeColor: inkColor,
        .strokeWidth: strokeWidth
    ]
    let strokeLine = CTLineCreateWithAttributedString(NSAttributedString(string: text, attributes: strokeAttrs))
    let bounds = CTLineGetBoundsWithOptions(strokeLine, [.useOpticalBounds])
    let tx = -bounds.width * 0.5 - bounds.origin.x

    ctx.saveGState()
    ctx.translateBy(x: cx, y: baselineY)
    if rotDeg != 0 { ctx.rotate(by: rotDeg * .pi / 180.0) }
    ctx.setLineJoin(.round)

    // Deep drop shadow + 3D extruded dark rim
    ctx.saveGState()
    ctx.setShadow(offset: CGSize(width: 0, height: -fontSize * 0.09), blur: fontSize * 0.16, color: CGColor(red: 0.08, green: 0.02, blue: 0.02, alpha: 0.92))
    ctx.textMatrix = .identity
    ctx.textPosition = CGPoint(x: tx, y: -fontSize * 0.055)
    CTLineDraw(strokeLine, ctx)
    ctx.restoreGState()

    ctx.textMatrix = .identity
    ctx.textPosition = CGPoint(x: tx, y: 0)
    CTLineDraw(strokeLine, ctx)

    // Bright fill pass
    let fillAttrs: [NSAttributedString.Key: Any] = [
        .font: font,
        .foregroundColor: fillColor
    ]
    let fillLine = CTLineCreateWithAttributedString(NSAttributedString(string: text, attributes: fillAttrs))
    ctx.textMatrix = .identity
    ctx.textPosition = CGPoint(x: tx, y: 0)
    CTLineDraw(fillLine, ctx)
    ctx.restoreGState()
}

func drawFeathers(_ ctx: CGContext, around cx: CGFloat, cy: CGFloat, radius: CGFloat, count: Int) {
    let ink = CGColor(red: 0.169, green: 0.110, blue: 0.095, alpha: 1.0)
    for i in 0..<count {
        let a = CGFloat(i) * (.pi * 2.0 / CGFloat(count)) + 0.35
        let dist = radius * (0.62 + 0.38 * CGFloat((i * 7) % 5) / 4.0)
        let fx = cx + cos(a) * dist
        let fy = cy + sin(a) * dist
        let fw = radius * 0.16
        let fh = radius * 0.075
        ctx.saveGState()
        ctx.translateBy(x: fx, y: fy)
        ctx.rotate(by: a + 0.5)
        ctx.setFillColor(i % 2 == 0 ? CGColor(red: 1, green: 1, blue: 0.98, alpha: 1) : CGColor(red: 1, green: 0.88, blue: 0.35, alpha: 1))
        ctx.setStrokeColor(ink)
        ctx.setLineWidth(max(2.0, radius * 0.02))
        ctx.addEllipse(in: CGRect(x: -fw * 0.5, y: -fh * 0.5, width: fw, height: fh))
        ctx.drawPath(using: .fillStroke)
        ctx.restoreGState()
    }
}

func renderCover(outW: Int, outH: Int, mode: String, destName: String) {
    let w = CGFloat(outW), h = CGFloat(outH)
    let cs = CGColorSpaceCreateDeviceRGB()
    guard let ctx = CGContext(
        data: nil, width: outW, height: outH, bitsPerComponent: 8, bytesPerRow: 0,
        space: cs, bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue
    ) else { exit(1) }
    ctx.interpolationQuality = .high

    // 1. Cozy Christmas Hearth Background (Tree + Snowy Window + Roaring Fireplace + Stockings + Cookies & Milk!)
    drawCoverFit(ctx, img: bgChristmas, w: w, h: h, shiftX: 0, shiftY: 0)

    // Warm golden hearth + snowy glow behind hero so the cover POPS on Playgama's dark grid!
    if let spot = CGGradient(colorsSpace: cs, colors: [
        CGColor(red: 1.0, green: 0.90, blue: 0.56, alpha: 0.44),
        CGColor(red: 1.0, green: 0.62, blue: 0.25, alpha: 0.18),
        CGColor(red: 0.2, green: 0.1, blue: 0.05, alpha: 0.0)
    ] as CFArray, locations: [0.0, 0.55, 1.0]) {
        let spotCenter = CGPoint(x: w * 0.48, y: mode == "portrait" ? h * 0.50 : h * 0.46)
        ctx.drawRadialGradient(spot, startCenter: spotCenter, startRadius: 10, endCenter: spotCenter, endRadius: min(w, h) * 0.72, options: [])
    }

    let ink = CGColor(red: 0.169, green: 0.110, blue: 0.095, alpha: 1.0)
    let gold = NSColor(calibratedRed: 1.0, green: 0.87, blue: 0.24, alpha: 1.0)
    let white = NSColor(calibratedRed: 1.0, green: 0.99, blue: 0.96, alpha: 1.0)
    let festiveRed = NSColor(calibratedRed: 1.0, green: 0.24, blue: 0.28, alpha: 1.0)

    if mode == "landscape" {
        // ===== 1920x1080 LANDSCAPE COVER =====
        // Keeps the glowing Christmas tree (left), snowy window (center), roaring fireplace + wreath + stockings (upper-right),
        // and plate of cookies & milk (lower-right corner) clearly visible while foregrounding our Christmas cast!
        drawSprite(ctx, img: sprSanta, cx: w * 0.145, cy: h * 0.50, targetH: h * 0.40, rotDeg: -6, flipX: false)
        drawSprite(ctx, img: sprSnowman, cx: w * 0.245, cy: h * 0.18, targetH: h * 0.27, rotDeg: 6, flipX: false)
        drawSprite(ctx, img: sprReindeer, cx: w * 0.87, cy: h * 0.66, targetH: h * 0.30, rotDeg: 8, flipX: true)

        // Hero Centerpiece: HUGE Sleeping Baby in Santa Hat nestled in Plush Velvet Sleigh Cradle + Teddy!
        drawSleighBack(ctx, cx: w * 0.455, cy: h * 0.30, scale: 1.92)
        drawSprite(ctx, img: sprPillow, cx: w * 0.455, cy: h * 0.33, targetH: h * 0.24, rotDeg: -2, shadowBlur: 10)
        drawSprite(ctx, img: sprBaby, cx: w * 0.455, cy: h * 0.475, targetH: h * 0.45, rotDeg: 0)
        drawSantaHat(ctx, cx: w * 0.439, cy: h * 0.656, scale: 2.05)
        drawSprite(ctx, img: sprTeddy, cx: w * 0.312, cy: h * 0.395, targetH: h * 0.19, rotDeg: -14)
        drawSleighFront(ctx, cx: w * 0.455, cy: h * 0.285, scale: 1.92)

        // Right-side Big Action Climax: Royal Pillow-Bat WHACKING a Jingle Gift Box (positioned so the roaring fireplace flames & cookies stay visible!)
        drawMotionSwipe(ctx, p0: CGPoint(x: w * 0.56, y: h * 0.12), ctrl: CGPoint(x: w * 0.67, y: h * 0.26), p1: CGPoint(x: w * 0.79, y: h * 0.29), width: 32)
        drawBurst(ctx, cx: w * 0.745, cy: h * 0.255, rOuter: 148, rInner: 82, points: 11, fill: CGColor(red: 1, green: 0.88, blue: 0.26, alpha: 0.98), stroke: ink, lineW: 9)
        drawFeathers(ctx, around: w * 0.745, cy: h * 0.255, radius: 182, count: 12)
        drawSprite(ctx, img: sprPillow, cx: w * 0.645, cy: h * 0.225, targetH: h * 0.23, rotDeg: 20)
        drawSprite(ctx, img: sprGift, cx: w * 0.815, cy: h * 0.255, targetH: h * 0.26, rotDeg: -22, flipX: false)
        drawOutlinedText(ctx, text: "WHACK!", cx: w * 0.745, baselineY: h * 0.068, fontSize: 80, strokeWidth: 18, fillColor: festiveRed, rotDeg: -6)

        // Crisp Falling Snowflakes across the festive frame
        drawSnowflakes(ctx, w: w, h: h, count: 38, scale: 1.35, avoidCenter: CGPoint(x: w * 0.455, y: h * 0.50), avoidRadius: h * 0.24)

        // Playgama-safe centered chunky 2-color stacked logo (stays clear of top-left portal badge!)
        drawOutlinedText(ctx, text: "DON'T WAKE", cx: w * 0.50, baselineY: h * 0.855, fontSize: 112, strokeWidth: 18, fillColor: gold, rotDeg: -1.5)
        drawOutlinedText(ctx, text: "THE BABY!", cx: w * 0.50, baselineY: h * 0.742, fontSize: 112, strokeWidth: 18, fillColor: white, rotDeg: -1.5)

    } else if mode == "square" {
        // ===== 800x800 SQUARE COVER =====
        drawSprite(ctx, img: sprSanta, cx: w * 0.15, cy: h * 0.52, targetH: h * 0.32, rotDeg: -6, flipX: false)
        drawSprite(ctx, img: sprReindeer, cx: w * 0.86, cy: h * 0.56, targetH: h * 0.27, rotDeg: 8, flipX: true)

        // Hero Centerpiece: Huge Baby in Santa Hat + Plush Velvet Sleigh Cradle!
        drawSleighBack(ctx, cx: w * 0.49, cy: h * 0.31, scale: 1.25)
        drawSprite(ctx, img: sprPillow, cx: w * 0.49, cy: h * 0.335, targetH: h * 0.21, rotDeg: -2, shadowBlur: 8)
        drawSprite(ctx, img: sprBaby, cx: w * 0.50, cy: h * 0.475, targetH: h * 0.41, rotDeg: 0)
        drawSantaHat(ctx, cx: w * 0.480, cy: h * 0.642, scale: 1.38)
        drawSleighFront(ctx, cx: w * 0.49, cy: h * 0.295, scale: 1.25)

        // Snowman peeking lower-left
        drawSprite(ctx, img: sprSnowman, cx: w * 0.16, cy: h * 0.18, targetH: h * 0.23, rotDeg: 7, flipX: false)

        // Bottom-right Pillow WHACK! on Jingle Gift Box
        drawMotionSwipe(ctx, p0: CGPoint(x: w * 0.38, y: h * 0.14), ctrl: CGPoint(x: w * 0.58, y: h * 0.22), p1: CGPoint(x: w * 0.78, y: h * 0.25), width: 22)
        drawBurst(ctx, cx: w * 0.74, cy: h * 0.22, rOuter: 100, rInner: 55, points: 10, fill: CGColor(red: 1, green: 0.88, blue: 0.26, alpha: 0.98), stroke: ink, lineW: 6)
        drawFeathers(ctx, around: w * 0.74, cy: h * 0.22, radius: 124, count: 10)
        drawSprite(ctx, img: sprPillow, cx: w * 0.56, cy: h * 0.19, targetH: h * 0.20, rotDeg: 18)
        drawSprite(ctx, img: sprGift, cx: w * 0.81, cy: h * 0.23, targetH: h * 0.24, rotDeg: -22, flipX: false)
        drawOutlinedText(ctx, text: "WHACK!", cx: w * 0.73, baselineY: h * 0.068, fontSize: 50, strokeWidth: 18, fillColor: festiveRed, rotDeg: -6)

        drawSnowflakes(ctx, w: w, h: h, count: 28, scale: 0.85, avoidCenter: CGPoint(x: w * 0.50, y: h * 0.50), avoidRadius: h * 0.22)

        // Chunky Centered 2-Color Logo (Playgama-safe top-left margin!)
        drawOutlinedText(ctx, text: "DON'T WAKE", cx: w * 0.52, baselineY: h * 0.865, fontSize: 88, strokeWidth: 18, fillColor: gold, rotDeg: -1.5)
        drawOutlinedText(ctx, text: "THE BABY!", cx: w * 0.52, baselineY: h * 0.752, fontSize: 88, strokeWidth: 18, fillColor: white, rotDeg: -1.5)

    } else {
        // ===== 1080x1920 PORTRAIT COVER =====
        drawSprite(ctx, img: sprReindeer, cx: w * 0.82, cy: h * 0.66, targetH: h * 0.145, rotDeg: 8, flipX: true)
        drawSprite(ctx, img: sprSanta, cx: w * 0.175, cy: h * 0.325, targetH: h * 0.18, rotDeg: -6, flipX: false)
        drawSprite(ctx, img: sprSnowman, cx: w * 0.84, cy: h * 0.335, targetH: h * 0.155, rotDeg: 8, flipX: true)

        // Centerpiece: Huge Baby in Santa Hat + Plush Velvet Sleigh Cradle + Teddy!
        drawSleighBack(ctx, cx: w * 0.50, cy: h * 0.445, scale: 1.85)
        drawSprite(ctx, img: sprPillow, cx: w * 0.50, cy: h * 0.465, targetH: h * 0.135, rotDeg: -2, shadowBlur: 10)
        drawSprite(ctx, img: sprBaby, cx: w * 0.505, cy: h * 0.545, targetH: h * 0.245, rotDeg: 0)
        drawSantaHat(ctx, cx: w * 0.485, cy: h * 0.643, scale: 1.98)
        drawSprite(ctx, img: sprTeddy, cx: w * 0.26, cy: h * 0.495, targetH: h * 0.105, rotDeg: -14)
        drawSleighFront(ctx, cx: w * 0.50, cy: h * 0.435, scale: 1.85)

        // Lower-center Big Action Climax: Royal Pillow-Bat WHACKING Jingle Gift Box!
        drawMotionSwipe(ctx, p0: CGPoint(x: w * 0.14, y: h * 0.16), ctrl: CGPoint(x: w * 0.45, y: h * 0.25), p1: CGPoint(x: w * 0.76, y: h * 0.23), width: 34)
        drawBurst(ctx, cx: w * 0.56, cy: h * 0.21, rOuter: 180, rInner: 100, points: 11, fill: CGColor(red: 1, green: 0.88, blue: 0.26, alpha: 0.98), stroke: ink, lineW: 9)
        drawFeathers(ctx, around: w * 0.56, cy: h * 0.21, radius: 220, count: 12)
        drawSprite(ctx, img: sprPillow, cx: w * 0.38, cy: h * 0.20, targetH: h * 0.135, rotDeg: 20)
        drawSprite(ctx, img: sprGift, cx: w * 0.68, cy: h * 0.205, targetH: h * 0.155, rotDeg: -22, flipX: false)
        drawOutlinedText(ctx, text: "WHACK!", cx: w * 0.54, baselineY: h * 0.082, fontSize: 100, strokeWidth: 18, fillColor: festiveRed, rotDeg: -5)

        drawSnowflakes(ctx, w: w, h: h, count: 40, scale: 1.35, avoidCenter: CGPoint(x: w * 0.505, y: h * 0.56), avoidRadius: w * 0.24)

        // Huge Bold Storybook Title at Top!
        drawOutlinedText(ctx, text: "DON'T WAKE", cx: w * 0.50, baselineY: h * 0.875, fontSize: 128, strokeWidth: 18, fillColor: gold, rotDeg: -1.5)
        drawOutlinedText(ctx, text: "THE BABY!", cx: w * 0.50, baselineY: h * 0.788, fontSize: 128, strokeWidth: 18, fillColor: white, rotDeg: -1.5)
    }

    guard let outCG = ctx.makeImage() else { exit(1) }
    let dest = outDir.appendingPathComponent(destName)
    savePNG(outCG, to: dest)
    let sz = (try? fm.attributesOfItem(atPath: dest.path)[.size] as? Int) ?? 0
    print("  \(destName)  \(outCG.width)x\(outCG.height)  \(sz) bytes")
}

renderCover(outW: 1920, outH: 1080, mode: "landscape", destName: "cover_landscape.png")
renderCover(outW: 800,  outH: 800,  mode: "square",    destName: "cover_square.png")
renderCover(outW: 1080, outH: 1920, mode: "portrait",  destName: "cover_portrait.png")
