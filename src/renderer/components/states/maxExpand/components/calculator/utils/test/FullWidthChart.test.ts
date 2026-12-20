



import { expect, it } from 'vitest';
import { Chart, type FunctionPlotOptions } from 'function-plot';
import { FullWidthChart } from '../FullWidthChart';

it('maps both domain boundaries to the full width and preserves the visible domain after resizing', () => {
  const options: FunctionPlotOptions = {
    target: { querySelector: () => null } as unknown as HTMLElement,
    width: 300, height: 200,
    xAxis: { position: 'sticky', domain: [-10, 10] },
    yAxis: { position: 'sticky', domain: [-10, 10] },
  };
  const chart = new FullWidthChart(options);
  try {
    chart.internalVars();
    expect(chart.meta.xScale!(-10)).toBe(0);
    expect(chart.meta.xScale!(10)).toBe(300);
    expect(chart.meta.xScale!(0)).toBe(150);
    expect(chart.meta.yScale!(0) + chart.meta.margin!.top!).toBe(100);
    options.xAxis!.domain = [3, 7];
    options.width = 240;
    chart.internalVars();
    expect(chart.meta.xScale!.domain()).toEqual([3, 7]);
    expect(chart.meta.xScale!(3)).toBe(0);
    expect(chart.meta.xScale!(7)).toBe(240);
    expect(Chart.cache[options.id!]).toBe(chart);
  } finally {
    chart.removeAllListeners();
    Reflect.deleteProperty(Chart.cache, options.id!);
  }
});
