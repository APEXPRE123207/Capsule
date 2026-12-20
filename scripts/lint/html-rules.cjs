



const { Rule } = require('html-validate');

const ATTRIBUTE_GROUPS = [
  /^class$/u, /^(id|name)$/u, /^data-/u, /^(src|for|type|href|value)$/u,
  /^(title|alt)$/u, /^(role|aria-)/u, /^tabindex$/u, /^style$/u,
];


class DocumentStandards extends Rule {

  setup() {
    this.on('attr', (event) => {
      if (/^on/iu.test(event.key)) {
        this.report({ node: event.target, location: event.location, message: '禁止 HTML 内联事件处理程序，请使用外部 JavaScript。' });
      }
    });
    this.on('element:ready', ({ target }) => {
      let previous = -1;
      target.attributes.forEach((attribute) => {
        const group = ATTRIBUTE_GROUPS.findIndex((pattern) => pattern.test(attribute.key));
        if (group < 0) return;
        if (group < previous) {
          this.report({ node: target, location: attribute.keyLocation, message: '属性顺序必须为 class → id/name → data-* → src/for/type/href/value → title/alt → role/aria-* → tabindex → style。' });
        }
        previous = group;
      });
    });
    this.on('dom:ready', ({ document }) => {
      ['html', 'head', 'body'].forEach((tag) => {
        if (!document.querySelector(tag)) {
          this.report({ node: document.root, message: `文档必须显式包含 <${tag}>。` });
        }
      });
      const charset = document.querySelector('head meta[charset]');
      if (!/^utf-8$/iu.test(charset?.getAttribute('charset')?.value ?? '')) {
        this.report({ node: charset ?? document.root, message: 'head 中必须声明 <meta charset="utf-8">。' });
      }
    });
  }
}

module.exports = { rules: { 'eisland/document-standards': DocumentStandards } };
