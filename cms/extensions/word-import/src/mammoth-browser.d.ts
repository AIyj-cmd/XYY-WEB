declare module 'mammoth/mammoth.browser' {
  type MammothResult = { value: string; messages: Array<{ message: string }> }
  const mammoth: {
    images: { imgElement(convert: (image: { contentType: string; readAsArrayBuffer(): Promise<ArrayBuffer> }) => Promise<{ src: string }>): unknown }
    convertToHtml(input: { arrayBuffer: ArrayBuffer }, options: { includeEmbeddedStyleMap: false; styleMap?: string[]; convertImage?: unknown }): Promise<MammothResult>
  }
  export default mammoth
}
