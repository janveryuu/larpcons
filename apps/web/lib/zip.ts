/** A small ZIP writer. Icons are tiny, so files are stored without compression. */
const TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
  return c >>> 0
})
const crc32 = (data: Uint8Array): number => {
  let c = 0xffffffff
  for (const byte of data) c = TABLE[(c ^ byte) & 0xff]! ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}

export function zip(files: { name: string; text: string }[]): Blob {
  const encoder = new TextEncoder()
  const bodies: BlobPart[] = []
  const index: BlobPart[] = []
  let offset = 0
  let indexSize = 0
  const record = (size: number, write: (view: DataView) => void): ArrayBuffer => {
    const buffer = new ArrayBuffer(size)
    write(new DataView(buffer))
    return buffer
  }
  for (const file of files) {
    const name = encoder.encode(file.name)
    const data = encoder.encode(file.text)
    const crc = crc32(data)
    const shared = (view: DataView, at: number): void => {
      view.setUint16(at, 20, true)
      view.setUint16(at + 2, 0x0800, true) // names are UTF-8
      view.setUint16(at + 8, 0x21, true) // 1 January 1980
      view.setUint32(at + 10, crc, true)
      view.setUint32(at + 14, data.length, true)
      view.setUint32(at + 18, data.length, true)
      view.setUint16(at + 22, name.length, true)
    }
    const head = record(30, (view) => {
      view.setUint32(0, 0x04034b50, true)
      shared(view, 4)
    })
    const entry = record(46, (view) => {
      view.setUint32(0, 0x02014b50, true)
      view.setUint16(4, 20, true)
      shared(view, 6)
      view.setUint32(42, offset, true)
    })
    bodies.push(head, name, data)
    index.push(entry, name)
    offset += 30 + name.length + data.length
    indexSize += 46 + name.length
  }
  const end = record(22, (view) => {
    view.setUint32(0, 0x06054b50, true)
    view.setUint16(8, files.length, true)
    view.setUint16(10, files.length, true)
    view.setUint32(12, indexSize, true)
    view.setUint32(16, offset, true)
  })
  return new Blob([...bodies, ...index, end], { type: "application/zip" })
}

export function saveFile(blob: Blob, name: string): void {
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = name
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
