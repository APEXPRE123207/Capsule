



import { Chart } from 'function-plot';


export class FullWidthChart extends Chart {

  override internalVars(): void {
    super.internalVars();
    const margin = this.meta.margin!;
    this.meta.width = this.meta.width! + margin.left! + margin.right!;
    margin.left = 0;
    margin.right = 0;
    this.initializeAxes();
  }


  override updateAxes(): void {
    super.updateAxes();
    const width = this.meta.width!;
    const scale = this.meta.xScale!;
    const canvas = this.canvas.merge(this.canvas.enter);
    canvas.selectAll('.x.axis .tick text').attr('text-anchor', function (this: SVGTextElement, value: number): string {
      const x = scale(value);
      const half = this.getComputedTextLength() / 2;
      return x <= half + 2 ? 'start' : x >= width - half - 2 ? 'end' : 'middle';
    });
    const axisX = Math.max(0, Math.min(width, scale(0)));
    canvas.selectAll('.y.axis .tick text').each(function (this: SVGTextElement): void {
      const inside = axisX < this.getComputedTextLength() + 3;
      this.setAttribute('text-anchor', inside ? 'start' : 'end');
      this.setAttribute('x', inside ? '3' : '-3');
    });
  }
}
