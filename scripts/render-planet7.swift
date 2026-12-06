import Foundation
import CoreGraphics
import ImageIO
import UniformTypeIdentifiers

struct RGB {
  var r, g, b: Double
}

func clamp(_ x: Double, _ a: Double, _ b: Double) -> Double { min(max(x, a), b) }
func smoothstep(_ e0: Double, _ e1: Double, _ x: Double) -> Double {
  let t = clamp((x - e0) / (e1 - e0), 0, 1)
  return t * t * (3 - 2 * t)
}
func mix(_ a: Double, _ b: Double, _ t: Double) -> Double { a + (b - a) * t }
func mix(_ a: RGB, _ b: RGB, _ t: Double) -> RGB {
  RGB(r: mix(a.r, b.r, t), g: mix(a.g, b.g, t), b: mix(a.b, b.b, t))
}
func hypot3(_ x: Double, _ y: Double, _ z: Double) -> Double { (x * x + y * y + z * z).squareRoot() }

let rimC = RGB(r: 186 / 255, g: 230 / 255, b: 253 / 255)
let shadow = RGB(r: 0.06, g: 0.12, b: 0.28)
let abyssal = RGB(r: 0.082, g: 0.165, b: 0.365)
let cobalt = RGB(r: 0.135, g: 0.345, b: 0.685)
let lagoon = RGB(r: 0.110, g: 0.745, b: 0.835)
let emerald = RGB(r: 0.165, g: 0.675, b: 0.585)
let mintPlateau = RGB(r: 0.420, g: 0.790, b: 0.695)
let violetMineral = RGB(r: 0.545, g: 0.475, b: 0.865)
let warmAmber = RGB(r: 0.925, g: 0.685, b: 0.485)
let snow = RGB(r: 0.955, g: 0.972, b: 0.995)

let lx0 = -0.38, ly0 = 0.58, lz0 = 0.72
let llen = hypot3(lx0, ly0, lz0)
let lx = lx0 / llen, ly = ly0 / llen, lz = lz0 / llen
var hx = lx, hy = ly, hz = lz + 1
let hlen = hypot3(hx, hy, hz)
hx /= hlen; hy /= hlen; hz /= hlen

func hash31(_ x: Int, _ y: Int, _ z: Int) -> Double {
  var n = UInt64(bitPattern: Int64(x) &* 374761393 &+ Int64(y) &* 668265263 &+ Int64(z) &* 1274126177)
  n = (n ^ (n >> 13)) &* 1274126177
  return Double(n & 0xFFFFFF) / Double(0xFFFFFF)
}

func vnoise(_ x: Double, _ y: Double, _ z: Double) -> Double {
  let x0 = Int(floor(x)), y0 = Int(floor(y)), z0 = Int(floor(z))
  let ux = fade(x - Double(x0)), uy = fade(y - Double(y0)), uz = fade(z - Double(z0))
  func c(_ ix: Int, _ iy: Int, _ iz: Int) -> Double { hash31(x0 + ix, y0 + iy, z0 + iz) }
  let y0v = mix(mix(c(0, 0, 0), c(1, 0, 0), ux), mix(c(0, 1, 0), c(1, 1, 0), ux), uy)
  let y1v = mix(mix(c(0, 0, 1), c(1, 0, 1), ux), mix(c(0, 1, 1), c(1, 1, 1), ux), uy)
  return mix(y0v, y1v, uz)
}

func fade(_ t: Double) -> Double { t * t * (3 - 2 * t) }

func fbm(_ x: Double, _ y: Double, _ z: Double, _ octaves: Int) -> Double {
  var v = 0.0, a = 0.55, sum = 0.0
  var px = x, py = y, pz = z
  for _ in 0..<octaves {
    v += a * vnoise(px, py, pz)
    sum += a
    px = px * 2.02 + 1.7
    py = py * 2.02 + 9.2
    pz = pz * 2.02 + 4.1
    a *= 0.48
  }
  return v / sum
}

func surfaceColor(dx: Double, dy: Double, dz: Double) -> (RGB, Double) {
  let h = fbm(dx * 2.15 + 0.35, dy * 2.15 + 1.15, dz * 2.15 + 0.6, 3)
  let coast = 0.50
  let isLand = smoothstep(coast - 0.012, coast + 0.02, h)
  let shallow = smoothstep(coast - 0.07, coast - 0.008, h) * (1 - isLand)
  let highland = smoothstep(0.62, 0.76, h)
  let snowPeak = smoothstep(0.82, 0.92, h)
  let polar = smoothstep(0.8, 0.96, abs(dy))
  var oceanCol = mix(abyssal, cobalt, smoothstep(0.2, coast - 0.03, h))
  oceanCol = mix(oceanCol, lagoon, shallow * 0.92)
  let biome = fbm(dx * 2.6 + 4.2, dy * 2.6 + 1.5, dz * 2.6 + 2.7, 2)
  var land = mix(emerald, mintPlateau, smoothstep(0.32, 0.68, biome))
  land = mix(land, warmAmber, smoothstep(0.64, 0.86, biome) * (1 - abs(dy)) * 0.42)
  land = mix(land, violetMineral, highland * 0.72)
  land = mix(land, snow, max(snowPeak * isLand * 0.8, polar * 0.4))
  return (mix(oceanCol, land, isLand), isLand)
}

func shadeSphere(dx: Double, dyUp: Double, d2: Double, pearl: Bool) -> (RGB, Double) {
  let dz = (1 - min(d2, 1)).squareRoot()
  let ndotl = max(0, dx * lx + dyUp * ly + dz * lz)
  let ndoth = max(0, dx * hx + dyUp * hy + dz * hz)
  var col: RGB
  var land: Double = 0
  if pearl {
    let body = RGB(r: 236 / 255, g: 246 / 255, b: 252 / 255)
    let shade = RGB(r: 125 / 255, g: 164 / 255, b: 196 / 255)
    col = mix(shade, body, smoothstep(0, 1, ndotl))
  } else {
    let surf = surfaceColor(dx: dx, dy: dyUp, dz: dz)
    land = surf.1
    let light = 0.5 + 0.58 * ndotl
    col = RGB(r: surf.0.r * light, g: surf.0.g * light, b: surf.0.b * light)
  }
  let fres = pow(1 - dz, 1.7)
  col = mix(col, rimC, fres * (pearl ? 0.25 : 0.22))
  let specAmp = pearl ? 0.7 : (1 - land) * 0.14 + land * 0.03
  let spec = pow(ndoth, pearl ? 28 : (land > 0.45 ? 18 : 42)) * specAmp
  let broad = pow(ndoth, 5) * (pearl ? 0.16 : (1 - land) * 0.05)
  col.r = min(1, col.r + spec + broad)
  col.g = min(1, col.g + spec + broad)
  col.b = min(1, col.b + spec + broad * 1.05)
  let limb = smoothstep(0.0, 0.22, dz)
  let darken = 1 - (1 - limb) * (pearl ? 0.08 : 0.16)
  col.r *= darken; col.g *= darken; col.b *= darken
  return (col, 1)
}

struct Moon {
  var x, y, rad, z: Double
  var pearl: Bool
}

func render(w: Int, h: Int, cx: Double, cy: Double, radius: Double, opening: Double, roll: Double, outerMul: Double, icon: Bool) -> [UInt8] {
  var pxls = [UInt8](repeating: 0, count: w * h * 4)
  let bands: [(Double, Double, Double)] = icon
    ? [(1.18, 1.30, 0.72)]
    : [(1.26, 1.38, 0.62), (1.46, 1.60, 0.78), (1.68, outerMul, 0.50)]
  let sOpen = sin(opening)
  let cOpen = cos(opening)
  let cr = cos(roll), sr = sin(roll)

  func ringSpace(_ x: Double, _ y: Double) -> (rho: Double, z: Double, rx: Double, ry: Double, pd: Double) {
    let dx = x - cx
    let dyUp = -(y - cy)
    let rx = dx * cr - dyUp * sr
    let ry = dx * sr + dyUp * cr
    let rho = hypot(rx, ry / sOpen)
    let z = -ry / sOpen * cOpen
    let pd = hypot(dx, dyUp)
    return (rho, z, rx, ry, pd)
  }

  func moonAt(_ theta: Double, _ mul: Double, _ radMul: Double, _ pearl: Bool) -> Moon {
    let rho = radius * mul
    let rx = rho * cos(theta)
    let ry = rho * sin(theta) * sOpen
    let dx = rx * cr + ry * sr
    let dyUp = -rx * sr + ry * cr
    let z = -ry / sOpen * cOpen
    return Moon(x: cx + dx, y: cy - dyUp, rad: radius * radMul, z: z, pearl: pearl)
  }

  let moons: [Moon] = icon
    ? [moonAt(2.5, 1.24, 0.055, true), moonAt(-0.35, 1.24, 0.07, false)]
    : [
        moonAt(2.62, 1.52, 0.048, true),
        moonAt(2.15, 1.32, 0.034, true),
        moonAt(-0.42, 1.66, 0.058, false),
        moonAt(-0.15, 1.50, 0.036, true)
      ]

  func ringCoverage(_ rho: Double) -> Double {
    let u = rho / radius
    var a = 0.0
    for b in bands {
      let inner = smoothstep(b.0 - 0.02, b.0 + 0.012, u)
      let outer = 1 - smoothstep(b.1 - 0.012, b.1 + 0.02, u)
      a = max(a, inner * outer * b.2)
    }
    return a
  }

  func over(_ i: Int, _ col: RGB, _ a: Double) {
    if a <= 0.001 { return }
    let ai = min(1, a)
    let dr = Double(pxls[i]) / 255
    let dg = Double(pxls[i + 1]) / 255
    let db = Double(pxls[i + 2]) / 255
    let da = Double(pxls[i + 3]) / 255
    let outA = ai + da * (1 - ai)
    if outA <= 0 { return }
    pxls[i] = UInt8(clamp((col.r * ai + dr * da * (1 - ai)) / outA, 0, 1) * 255 + 0.5)
    pxls[i + 1] = UInt8(clamp((col.g * ai + dg * da * (1 - ai)) / outA, 0, 1) * 255 + 0.5)
    pxls[i + 2] = UInt8(clamp((col.b * ai + db * da * (1 - ai)) / outA, 0, 1) * 255 + 0.5)
    pxls[i + 3] = UInt8(clamp(outA, 0, 1) * 255 + 0.5)
  }

  for y in 0..<h {
    for x in 0..<w {
      let fx = Double(x) + 0.5
      let fy = Double(y) + 0.5
      let i = (y * w + x) * 4
      let dxp = (fx - cx) / radius
      let dyp = -(fy - cy) / radius
      let d = hypot(dxp, dyp)

      if d < 1.28 {
        let g = exp(-pow((d - 0.72) * 3.4, 2)) * 0.045
        over(i, RGB(r: 125 / 255, g: 211 / 255, b: 252 / 255), g)
      }

      let ring = ringSpace(fx, fy)
      let backA = ring.z < 0 ? ringCoverage(ring.rho) : 0
      if backA > 0 && ring.pd > radius * 0.985 {
        let fade = smoothstep(radius * 0.985, radius * 1.04, ring.pd)
        let along = clamp(ring.rx / (radius * outerMul) * 0.5 + 0.5, 0, 1)
        let left = RGB(r: 191 / 255, g: 219 / 255, b: 254 / 255)
        let right = RGB(r: 248 / 255, g: 252 / 255, b: 255 / 255)
        over(i, mix(left, right, along), backA * fade * 0.92)
      }

      for m in moons where m.z < 0 {
        let mdx = (fx - m.x) / m.rad
        let mdy = -(fy - m.y) / m.rad
        let md2 = mdx * mdx + mdy * mdy
        let cover = 1 - smoothstep(1 - 1.4 / m.rad, 1 + 0.4 / m.rad, md2.squareRoot())
        if cover > 0 && ring.pd > radius * 0.99 {
          let (col, _) = shadeSphere(dx: mdx, dyUp: mdy, d2: min(md2, 1), pearl: m.pearl)
          over(i, m.pearl ? col : mix(cobalt, RGB(r: 125 / 255, g: 211 / 255, b: 252 / 255), 0.35 + 0.65 * max(0, mdx * lx + mdy * ly)), cover)
        }
      }

      let cover = 1 - smoothstep(1 - 1.3 / radius, 1 + 0.35 / radius, d)
      if cover > 0 {
        let (col, _) = shadeSphere(dx: dxp, dyUp: dyp, d2: min(d * d, 1), pearl: false)
        over(i, col, cover)
      } else if d < 1.16 {
        let a = (1 - smoothstep(1.0, 1.16, d)) * 0.30
        let lift = clamp(0.45 + 0.55 * max(0, -dxp * 0.4 + dyp * 0.5), 0, 1)
        over(i, rimC, a * lift)
      }

      let frontA = ring.z >= 0 ? ringCoverage(ring.rho) : 0
      if frontA > 0 {
        let along = clamp(ring.rx / (radius * outerMul) * 0.5 + 0.5, 0, 1)
        let left = RGB(r: 186 / 255, g: 214 / 255, b: 252 / 255)
        let right = RGB(r: 255 / 255, g: 255 / 255, b: 255 / 255)
        var col = mix(left, right, along)
        var a = frontA
        if ring.pd < radius * 1.12 {
          let sh = smoothstep(radius * 1.12, radius * 0.86, ring.pd)
          col = mix(col, shadow, sh * 0.28)
          a *= mix(1, 0.72, sh)
        }
        if ring.pd < radius { a *= 0.58 }
        over(i, col, a)
      }

      for m in moons where m.z >= 0 {
        let mdx = (fx - m.x) / m.rad
        let mdy = -(fy - m.y) / m.rad
        let md2 = mdx * mdx + mdy * mdy
        let mc = 1 - smoothstep(1 - 1.4 / m.rad, 1 + 0.4 / m.rad, md2.squareRoot())
        if mc > 0 {
          if m.pearl {
            let (col, _) = shadeSphere(dx: mdx, dyUp: mdy, d2: min(md2, 1), pearl: true)
            over(i, col, mc)
          } else {
            let nd = max(0, mdx * lx + mdy * ly + (1 - min(md2, 1)).squareRoot() * lz)
            let body = mix(RGB(r: 3 / 255, g: 105 / 255, b: 161 / 255), RGB(r: 186 / 255, g: 230 / 255, b: 253 / 255), smoothstep(0, 1, nd))
            over(i, body, mc)
          }
        }
      }
    }
  }
  return pxls
}

func crop(_ src: [UInt8], w: Int, h: Int, pad: Int, threshold: UInt8) -> (pixels: [UInt8], w: Int, h: Int) {
  var minX = w, minY = h, maxX = 0, maxY = 0
  for y in 0..<h {
    for x in 0..<w where src[(y * w + x) * 4 + 3] > threshold {
      if x < minX { minX = x }
      if y < minY { minY = y }
      if x > maxX { maxX = x }
      if y > maxY { maxY = y }
    }
  }
  minX = max(0, minX - pad); minY = max(0, minY - pad)
  maxX = min(w - 1, maxX + pad); maxY = min(h - 1, maxY + pad)
  let cw = maxX - minX + 1
  let ch = maxY - minY + 1
  var out = [UInt8](repeating: 0, count: cw * ch * 4)
  for y in 0..<ch {
    let s = ((y + minY) * w + minX) * 4
    let d = y * cw * 4
    out.replaceSubrange(d..<(d + cw * 4), with: src[s..<(s + cw * 4)])
  }
  return (out, cw, ch)
}

func savePNG(_ pixels: [UInt8], w: Int, h: Int, path: String) {
  let cs = CGColorSpaceCreateDeviceRGB()
  let data = Data(pixels) as CFData
  guard let provider = CGDataProvider(data: data),
        let image = CGImage(
          width: w, height: h,
          bitsPerComponent: 8, bitsPerPixel: 32, bytesPerRow: w * 4,
          space: cs,
          bitmapInfo: CGBitmapInfo(rawValue: CGImageAlphaInfo.last.rawValue),
          provider: provider, decode: nil, shouldInterpolate: true, intent: .defaultIntent
        ),
        let dest = CGImageDestinationCreateWithURL(URL(fileURLWithPath: path) as CFURL, UTType.png.identifier as CFString, 1, nil)
  else {
    fputs("failed to write \(path)\n", stderr)
    exit(1)
  }
  CGImageDestinationAddImage(dest, image, nil)
  if !CGImageDestinationFinalize(dest) {
    fputs("finalize failed \(path)\n", stderr)
    exit(1)
  }
  print("wrote \(path) \(w)x\(h)")
}

let root = CommandLine.arguments.count > 1 ? CommandLine.arguments[1] : "public/brand"
let mark = render(w: 1800, h: 1100, cx: 900, cy: 540, radius: 330, opening: 0.46, roll: 0.30, outerMul: 1.78, icon: false)
let cropped = crop(mark, w: 1800, h: 1100, pad: 18, threshold: 16)
savePNG(cropped.pixels, w: cropped.w, h: cropped.h, path: root + "/planet7-mark.png")

let icon = render(w: 1024, h: 1024, cx: 512, cy: 512, radius: 340, opening: 0.50, roll: 0.28, outerMul: 1.28, icon: true)
savePNG(icon, w: 1024, h: 1024, path: root + "/planet7-icon.png")
