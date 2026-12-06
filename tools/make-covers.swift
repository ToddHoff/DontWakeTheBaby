#!/usr/bin/env swift
// Generates high-CTR, exact-size Playgama store covers built 100% from Don't Wake The Baby's real in-game art:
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

let bgBough = loadImg("bg_bough.jpg")
let sprBough = loadImg("sprite_bough.png")
let sprBaby = loadImg("baby_sleep.png")
let sprPillow = loadImg("sprite_pillow.png")
let sprFrog = loadImg("sprite_frog.png")
let sprWolf = loadImg("sprite_wolf.png")
let sprSoldier = loadImg("sprite_soldier.png")
let sprGoose = loadImg("sprite_goose.png")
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
        ctx.setShadow(offset: CGSize(width: 0, height: -shadowBlur * 0.35), blur: shadowBlur, color: CGColor(red: 0.05, green: 0.04, blue: 0.12, alpha: 0.65))
    }
    ctx.draw(img, in: CGRect(x: -dw * 0.5, y: -dh * 0.5, width: dw, height: dh))
    ctx.restoreGState()
}

func drawCrown(_ ctx: CGContext, cx: CGFloat, cy: CGFloat, scale: CGFloat) {
    ctx.saveGState()
    ctx.translateBy(x: cx, y: cy)
    ctx.rotate(by: 0.12)
    ctx.scaleBy(x: scale, y: scale)
    let path = CGMutablePath()
    path.move(to: CGPoint(x: -22, y: -8))
    path.addLine(to: CGPoint(x: -26, y: 18))
    path.addLine(to: CGPoint(x: -10, y: 5))
    path.addLine(to: CGPoint(x: 0, y: 24))
    path.addLine(to: CGPoint(x: 10, y: 5))
    path.addLine(to: CGPoint(x: 26, y: 18))
    path.addLine(to: CGPoint(x: 22, y: -8))
    path.closeSubpath()
    ctx.setFillColor(CGColor(red: 1.0, green: 0.875, blue: 0.302, alpha: 1.0))
    ctx.setStrokeColor(CGColor(red: 0.169, green: 0.129, blue: 0.118, alpha: 1.0))
    ctx.setLineWidth(5.0)
    ctx.setLineJoin(.round)
    ctx.addPath(path)
    ctx.drawPath(using: .fillStroke)
    ctx.setFillColor(CGColor(red: 1.0, green: 0.28, blue: 0.34, alpha: 1.0))
    ctx.fillEllipse(in: CGRect(x: -4.5, y: -1, width: 9, height: 9))
    ctx.setFillColor(CGColor(red: 0.33, green: 0.82, blue: 1.0, alpha: 1.0))
    ctx.fillEllipse(in: CGRect(x: -15, y: -3, width: 6.5, height: 6.5))
    ctx.fillEllipse(in: CGRect(x: 8.5, y: -3, width: 6.5, height: 6.5))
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
    let inkColor = NSColor(calibratedRed: 0.169, green: 0.129, blue: 0.118, alpha: 1.0)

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

    // Deep drop shadow + 3D extruded dark-brown rim
    ctx.saveGState()
    ctx.setShadow(offset: CGSize(width: 0, height: -fontSize * 0.09), blur: fontSize * 0.16, color: CGColor(red: 0.04, green: 0.03, blue: 0.10, alpha: 0.92))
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
    let ink = CGColor(red: 0.169, green: 0.129, blue: 0.118, alpha: 1.0)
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

    // 1. Rich Moonlit Fairy-Tale Forest Background (from our actual Tale 1 background)
    drawCoverFit(ctx, img: bgBough, w: w, h: h, shiftX: mode == "portrait" ? -w * 0.12 : 0, shiftY: 0)

    // Bright luminous storybook glow behind the hero & action so the thumbnail POPS on Playgama's dark grid!
    if let spot = CGGradient(colorsSpace: cs, colors: [
        CGColor(red: 1.0, green: 0.94, blue: 0.65, alpha: 0.50),
        CGColor(red: 0.45, green: 0.72, blue: 1.0, alpha: 0.22),
        CGColor(red: 0.2, green: 0.3, blue: 0.6, alpha: 0.0)
    ] as CFArray, locations: [0.0, 0.55, 1.0]) {
        let spotCenter = CGPoint(x: w * 0.5, y: mode == "portrait" ? h * 0.48 : h * 0.48)
        ctx.drawRadialGradient(spot, startCenter: spotCenter, startRadius: 10, endCenter: spotCenter, endRadius: min(w, h) * 0.72, options: [])
    }

    let ink = CGColor(red: 0.169, green: 0.129, blue: 0.118, alpha: 1.0)
    let gold = NSColor(calibratedRed: 1.0, green: 0.87, blue: 0.24, alpha: 1.0)
    let white = NSColor(calibratedRed: 1.0, green: 0.99, blue: 0.96, alpha: 1.0)
    let coral = NSColor(calibratedRed: 1.0, green: 0.30, blue: 0.36, alpha: 1.0)

    if mode == "landscape" {
        // ===== 1920x1080 LANDSCAPE COVER (Playgama-safe top-left margin + huge punchy hero!) =====
        drawSprite(ctx, img: sprWolf, cx: w * 0.14, cy: h * 0.56, targetH: h * 0.36, rotDeg: -5, flipX: false)
        drawSprite(ctx, img: sprSoldier, cx: w * 0.23, cy: h * 0.17, targetH: h * 0.28, rotDeg: 6, flipX: false)
        drawSprite(ctx, img: sprGoose, cx: w * 0.86, cy: h * 0.65, targetH: h * 0.28, rotDeg: 10, flipX: true)

        // Hero Centerpiece: HUGE Crowned Sleeping Baby in Mossy Oak Cradle + Teddy!
        drawSprite(ctx, img: sprBough, cx: w * 0.46, cy: h * 0.30, targetH: h * 0.29, rotDeg: -2)
        drawSprite(ctx, img: sprBaby, cx: w * 0.47, cy: h * 0.47, targetH: h * 0.47, rotDeg: 0)
        drawCrown(ctx, cx: w * 0.442, cy: h * 0.678, scale: 1.85)
        drawSprite(ctx, img: sprTeddy, cx: w * 0.31, cy: h * 0.40, targetH: h * 0.20, rotDeg: -14)

        // Right-side Big Action Climax: Royal Pillow-Bat WHACKING the Frog Prince!
        drawMotionSwipe(ctx, p0: CGPoint(x: w * 0.57, y: h * 0.16), ctrl: CGPoint(x: w * 0.69, y: h * 0.33), p1: CGPoint(x: w * 0.82, y: h * 0.38), width: 34)
        drawBurst(ctx, cx: w * 0.78, cy: h * 0.33, rOuter: 170, rInner: 95, points: 11, fill: CGColor(red: 1, green: 0.88, blue: 0.26, alpha: 0.98), stroke: ink, lineW: 9)
        drawFeathers(ctx, around: w * 0.78, cy: h * 0.33, radius: 210, count: 12)
        drawSprite(ctx, img: sprPillow, cx: w * 0.67, cy: h * 0.28, targetH: h * 0.26, rotDeg: 22)
        drawSprite(ctx, img: sprFrog, cx: w * 0.85, cy: h * 0.30, targetH: h * 0.30, rotDeg: -26, flipX: true)
        drawOutlinedText(ctx, text: "WHACK!", cx: w * 0.78, baselineY: h * 0.125, fontSize: 84, strokeWidth: 18, fillColor: coral, rotDeg: -7)

        // Playgama-safe centered chunky 2-color stacked logo (stays clear of top-left portal badge!)
        drawOutlinedText(ctx, text: "DON'T WAKE", cx: w * 0.50, baselineY: h * 0.855, fontSize: 112, strokeWidth: 18, fillColor: gold, rotDeg: -1.5)
        drawOutlinedText(ctx, text: "THE BABY!", cx: w * 0.50, baselineY: h * 0.742, fontSize: 112, strokeWidth: 18, fillColor: white, rotDeg: -1.5)

    } else if mode == "square" {
        // ===== 800x800 SQUARE COVER =====
        drawSprite(ctx, img: sprWolf, cx: w * 0.15, cy: h * 0.54, targetH: h * 0.29, rotDeg: -6, flipX: false)
        drawSprite(ctx, img: sprGoose, cx: w * 0.87, cy: h * 0.56, targetH: h * 0.24, rotDeg: 10, flipX: true)

        // Hero Centerpiece: Huge Crowned Sleeping Baby in Oak Cradle!
        drawSprite(ctx, img: sprBough, cx: w * 0.49, cy: h * 0.32, targetH: h * 0.25, rotDeg: -2)
        drawSprite(ctx, img: sprBaby, cx: w * 0.50, cy: h * 0.48, targetH: h * 0.43, rotDeg: 0)
        drawCrown(ctx, cx: w * 0.464, cy: h * 0.668, scale: 1.25)

        // Bottom-right Pillow WHACK! on Frog Prince
        drawMotionSwipe(ctx, p0: CGPoint(x: w * 0.35, y: h * 0.14), ctrl: CGPoint(x: w * 0.56, y: h * 0.22), p1: CGPoint(x: w * 0.78, y: h * 0.25), width: 22)
        drawBurst(ctx, cx: w * 0.74, cy: h * 0.22, rOuter: 102, rInner: 56, points: 10, fill: CGColor(red: 1, green: 0.88, blue: 0.26, alpha: 0.98), stroke: ink, lineW: 6)
        drawFeathers(ctx, around: w * 0.74, cy: h * 0.22, radius: 126, count: 10)
        drawSprite(ctx, img: sprPillow, cx: w * 0.55, cy: h * 0.19, targetH: h * 0.21, rotDeg: 18)
        drawSprite(ctx, img: sprFrog, cx: w * 0.82, cy: h * 0.22, targetH: h * 0.26, rotDeg: -25, flipX: true)
        drawOutlinedText(ctx, text: "WHACK!", cx: w * 0.73, baselineY: h * 0.068, fontSize: 50, strokeWidth: 18, fillColor: coral, rotDeg: -6)

        // Chunky Centered 2-Color Logo (Playgama-safe top-left margin!)
        drawOutlinedText(ctx, text: "DON'T WAKE", cx: w * 0.52, baselineY: h * 0.865, fontSize: 88, strokeWidth: 18, fillColor: gold, rotDeg: -1.5)
        drawOutlinedText(ctx, text: "THE BABY!", cx: w * 0.52, baselineY: h * 0.752, fontSize: 88, strokeWidth: 18, fillColor: white, rotDeg: -1.5)

    } else {
        // ===== 1080x1920 PORTRAIT COVER =====
        drawSprite(ctx, img: sprGoose, cx: w * 0.82, cy: h * 0.65, targetH: h * 0.135, rotDeg: 10, flipX: true)
        drawSprite(ctx, img: sprWolf, cx: w * 0.18, cy: h * 0.34, targetH: h * 0.17, rotDeg: -6, flipX: false)
        drawSprite(ctx, img: sprSoldier, cx: w * 0.84, cy: h * 0.32, targetH: h * 0.17, rotDeg: 8, flipX: true)

        // Centerpiece: Huge Crowned Sleeping Baby in Oak Cradle + Teddy!
        drawSprite(ctx, img: sprBough, cx: w * 0.50, cy: h * 0.44, targetH: h * 0.15, rotDeg: -2)
        drawSprite(ctx, img: sprBaby, cx: w * 0.51, cy: h * 0.545, targetH: h * 0.255, rotDeg: 0)
        drawCrown(ctx, cx: w * 0.474, cy: h * 0.658, scale: 1.82)
        drawSprite(ctx, img: sprTeddy, cx: w * 0.26, cy: h * 0.495, targetH: h * 0.11, rotDeg: -14)

        // Lower-center Big Action Climax: Royal Pillow-Bat WHACKING Frog Prince!
        drawMotionSwipe(ctx, p0: CGPoint(x: w * 0.14, y: h * 0.16), ctrl: CGPoint(x: w * 0.45, y: h * 0.25), p1: CGPoint(x: w * 0.76, y: h * 0.23), width: 34)
        drawBurst(ctx, cx: w * 0.56, cy: h * 0.21, rOuter: 185, rInner: 102, points: 11, fill: CGColor(red: 1, green: 0.88, blue: 0.26, alpha: 0.98), stroke: ink, lineW: 9)
        drawFeathers(ctx, around: w * 0.56, cy: h * 0.21, radius: 225, count: 12)
        drawSprite(ctx, img: sprPillow, cx: w * 0.38, cy: h * 0.20, targetH: h * 0.14, rotDeg: 20)
        drawSprite(ctx, img: sprFrog, cx: w * 0.69, cy: h * 0.20, targetH: h * 0.16, rotDeg: -26, flipX: true)
        drawOutlinedText(ctx, text: "WHACK!", cx: w * 0.54, baselineY: h * 0.082, fontSize: 100, strokeWidth: 18, fillColor: coral, rotDeg: -5)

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
