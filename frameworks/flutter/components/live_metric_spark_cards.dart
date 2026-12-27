import 'dart:async';
import 'dart:math' as math;
import 'dart:ui' as ui;
import 'package:flutter/gestures.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import '../foundation/agent_ui_tokens.dart';
import '../foundation/surface_frame.dart';

const Map<String, List<String>> _kLucideIcons = <String, List<String>>{
  'Activity': <String>['M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2'],
};

dynamic buildPoints([dynamic values]) {
  dynamic min = _mathMin(<dynamic>[..._asList(values)]);
  dynamic max = _mathMax(<dynamic>[..._asList(values)]);
  dynamic span = _mathMax(<dynamic>[(_num(max) - _num(min)), 0.001]);
  dynamic paddedMin = (_num(min) - _num((_num(span) * _num(0.08))));
  dynamic paddedSpan = (_num(span) * _num(1.16));
  dynamic innerW = (_num(SVG_W) - _num((_num(PAD_X) * _num(2))));
  return _arrMap(values, ([dynamic v, dynamic idx]) => (<String, dynamic>{'x': _add(PAD_X, (_num(((_num(idx) / _num(_mathMax(<dynamic>[1, (_num(_len(values)) - _num(1))]))))) * _num(innerW))), 'y': (_num(_add(PAD_TOP, INNER_H)) - _num((_num(((_num(((_num(v) - _num(paddedMin)))) / _num(paddedSpan)))) * _num(INNER_H))))}));
}
dynamic buildAreaPath([dynamic linePath, dynamic pts]) {
  if ((_len(pts) == 0)) {
    return '';
  }
  dynamic last = _idx(pts, (_num(_len(pts)) - _num(1)));
  dynamic first = _idx(pts, 0);
  return '${_str(linePath)} L ${_str(_num(_prop(last, 'x')).toStringAsFixed(_num(2).toInt().clamp(0, 20)))} ${_str(BASELINE_Y)} L ${_str(_num(_prop(first, 'x')).toStringAsFixed(_num(2).toInt().clamp(0, 20)))} ${_str(BASELINE_Y)} Z';
}
dynamic samplePointAt([dynamic pts, dynamic fractionalIdx]) {
  if ((_len(pts) == 0)) {
    return <String, dynamic>{'x': 0, 'y': 0};
  }
  dynamic clamped = _mathMax(<dynamic>[0, _mathMin(<dynamic>[(_num(_len(pts)) - _num(1)), fractionalIdx])]);
  dynamic lo = _num(clamped).floor();
  dynamic hi = _mathMin(<dynamic>[(_num(_len(pts)) - _num(1)), _add(lo, 1)]);
  dynamic t = (_num(clamped) - _num(lo));
  return <String, dynamic>{'x': _add(_prop(_idx(pts, lo), 'x'), (_num(((_num(_prop(_idx(pts, hi), 'x')) - _num(_prop(_idx(pts, lo), 'x'))))) * _num(t))), 'y': _add(_prop(_idx(pts, lo), 'y'), (_num(((_num(_prop(_idx(pts, hi), 'y')) - _num(_prop(_idx(pts, lo), 'y'))))) * _num(t)))};
}
dynamic POINT_COUNT = 20;
dynamic TIMESTAMPS = <String, dynamic>{'1h': <dynamic>['11:03', '11:06', '11:09', '11:12', '11:15', '11:18', '11:21', '11:24', '11:27', '11:30', '11:33', '11:36', '11:39', '11:42', '11:45', '11:48', '11:51', '11:54', '11:57', '12:00'], '6h': <dynamic>['06:18', '06:36', '06:54', '07:12', '07:30', '07:48', '08:06', '08:24', '08:42', '09:00', '09:18', '09:36', '09:54', '10:12', '10:30', '10:48', '11:06', '11:24', '11:42', '12:00'], '24h': <dynamic>['13:00', '14:15', '15:30', '16:45', '18:00', '19:15', '20:30', '21:45', '23:00', '00:15', '01:30', '02:45', '04:00', '05:15', '06:30', '07:45', '09:00', '10:15', '11:00', '12:00']};
dynamic METRICS = <dynamic>[<String, dynamic>{'id': 'rpm', 'label': 'Requests / min', 'stroke': 'var(--chart-blue)', 'kind': 'count', 'formatCompact': ([dynamic v]) => '${_str(_formatLocale(_num(v).round()))}', 'series': <String, dynamic>{'1h': <dynamic>[940, 985, 1020, 1065, 1110, 1090, 1145, 1210, 1295, 1340, 1280, 1240, 1275, 1315, 1390, 1420, 1365, 1310, 1290, 1324], '6h': <dynamic>[680, 720, 760, 810, 890, 940, 1015, 1090, 1160, 1240, 1295, 1330, 1280, 1225, 1260, 1310, 1355, 1380, 1345, 1324], '24h': <dynamic>[820, 910, 980, 1040, 990, 860, 740, 620, 510, 440, 410, 430, 495, 610, 780, 960, 1150, 1280, 1340, 1324]}}, <String, dynamic>{'id': 'latency', 'label': 'P95 Latency', 'stroke': 'var(--chart-violet)', 'kind': 'count', 'suffix': ' ms', 'formatCompact': ([dynamic v]) => '${_str(_num(v).round())}ms', 'series': <String, dynamic>{'1h': <dynamic>[142, 138, 145, 151, 148, 156, 162, 174, 198, 212, 189, 176, 164, 158, 169, 173, 155, 149, 144, 146], '6h': <dynamic>[128, 131, 134, 139, 145, 152, 149, 164, 178, 185, 192, 184, 171, 162, 158, 166, 159, 151, 148, 146], '24h': <dynamic>[154, 162, 171, 168, 158, 144, 132, 124, 118, 115, 114, 119, 126, 135, 146, 162, 178, 169, 152, 146]}}, <String, dynamic>{'id': 'tokens', 'label': 'Token Rate', 'stroke': 'var(--chart-green)', 'kind': 'count', 'suffix': 'k/s', 'formatCompact': ([dynamic v]) => '${_str(_num(v).toStringAsFixed(_num(1).toInt().clamp(0, 20)))}k', 'series': <String, dynamic>{'1h': <dynamic>[31.2, 32.8, 34.1, 35.6, 37.2, 36.4, 38.9, 41.2, 44.8, 46.5, 43.9, 42.1, 43.4, 45.2, 48.1, 49.4, 46.8, 44.5, 43.2, 44.6], '6h': <dynamic>[22.4, 24.1, 25.8, 28, 30.6, 32.4, 35.2, 38.1, 40.4, 43.2, 45.1, 46, 44.2, 41.8, 43.1, 45, 46.4, 47.2, 45.3, 44.6], '24h': <dynamic>[28.4, 31.8, 34.5, 36.2, 33.9, 29.1, 24.6, 20.4, 16.8, 14.2, 13.5, 14.4, 16.9, 21.3, 27.8, 34.6, 40.8, 44.9, 46.2, 44.6]}}, <String, dynamic>{'id': 'spend', 'label': 'Spend / hr', 'stroke': 'var(--chart-amber)', 'kind': 'cost', 'formatCompact': ([dynamic v]) => '\$${_str(_num(v).toStringAsFixed(_num(2).toInt().clamp(0, 20)))}', 'series': <String, dynamic>{'1h': <dynamic>[13.2, 13.8, 14.3, 14.9, 15.6, 15.2, 16.1, 17.3, 18.9, 19.6, 18.4, 17.8, 18.1, 18.9, 20.1, 20.6, 19.5, 18.6, 18.1, 18.74], '6h': <dynamic>[9.8, 10.4, 11.2, 12.1, 13.2, 14.1, 15.2, 16.4, 17.5, 18.6, 19.4, 19.8, 19, 18, 18.5, 19.2, 19.7, 20, 19.1, 18.74], '24h': <dynamic>[12.1, 13.5, 14.8, 15.4, 14.3, 12.4, 10.6, 8.9, 7.4, 6.2, 5.9, 6.3, 7.5, 9.4, 12, 14.9, 17.6, 19.2, 19.6, 18.74]}}];
dynamic SVG_W = 240;
dynamic SVG_H = 62;
dynamic PAD_X = 6;
dynamic PAD_TOP = 8;
dynamic PAD_BOTTOM = 6;
dynamic BASELINE_Y = (_num(SVG_H) - _num(PAD_BOTTOM));
dynamic INNER_H = (_num(BASELINE_Y) - _num(PAD_TOP));
dynamic GRID_FRACTIONS = <dynamic>[0, 0.5, 1];

/// 4 synchronized telemetry sparklines sharing one live crosshair scrubber across all cards.
class LiveMetricSparkCards extends StatefulWidget {
  const LiveMetricSparkCards({
    super.key,
    this.props = const <String, dynamic>{},
  });

  final Map<String, dynamic> props;

  @override
  State<LiveMetricSparkCards> createState() => _LiveMetricSparkCardsState();
}

class _LiveMetricSparkCardsState extends _AgComponentState<LiveMetricSparkCards> {
  @override
  Widget build(BuildContext context) {
    final dynamic _b1 = widget.props;
    dynamic clsProp = _prop(_b1, 'cls');
    final String uid = 'agid0';
    final dynamic range = _useStateVal(0, () => '1h');
    final dynamic setRange = _useStateSetter(0);
    final dynamic hoverIndex = _useStateVal(1, () => null);
    final dynamic setHoverIndex = _useStateSetter(1);
    final dynamic activeCardId = _useStateVal(2, () => null);
    final dynamic setActiveCardId = _useStateSetter(2);
    dynamic activeIdx = (hoverIndex ?? (_num(POINT_COUNT) - _num(1)));
    final double smoothIdx = _useOlaValue(0, activeIdx, 140, 0.01);
    dynamic activeTimestamp = _idx(_idx(TIMESTAMPS, range), activeIdx);
    dynamic isScrubbing = (hoverIndex != null);
    dynamic computedMetrics = (() {
      return _arrMap(METRICS, ([dynamic metric]) {
        dynamic data = _idx(_prop(metric, 'series'), range);
        dynamic pts = _callFn(buildPoints, <dynamic>[data]);
        dynamic linePath = _buildSmoothPath(pts);
        dynamic areaPath = _callFn(buildAreaPath, <dynamic>[linePath, pts]);
        dynamic min = _mathMin(<dynamic>[..._asList(data)]);
        dynamic max = _mathMax(<dynamic>[..._asList(data)]);
        dynamic avg = (_num(_arrReduce(data, ([dynamic s, dynamic n]) => _add(s, n), 0)) / _num(_len(data)));
        return <String, dynamic>{'metric': metric, 'data': data, 'pts': pts, 'linePath': linePath, 'areaPath': areaPath, 'min': min, 'max': max, 'avg': avg};
      });
    })();
    dynamic handlePointerMove;
    handlePointerMove = ([dynamic cardId, dynamic e]) {
      dynamic rect = _getRect(_prop(e, 'currentTarget'));
      if (_lte(_prop(rect, 'width'), 0)) {
        return null;
      }
      dynamic innerPadRatio = (_num(PAD_X) / _num(SVG_W));
      dynamic rawRatio = (_num(((_num(_prop(e, 'clientX')) - _num(_prop(rect, 'left'))))) / _num(_prop(rect, 'width')));
      dynamic clamped = _mathMax(<dynamic>[0, _mathMin(<dynamic>[1, (_num(((_num(rawRatio) - _num(innerPadRatio)))) / _num(((_num(1) - _num((_num(innerPadRatio) * _num(2)))))))])]);
      dynamic idx = _num((_num(clamped) * _num(((_num(POINT_COUNT) - _num(1)))))).round();
      _callFn(setHoverIndex, <dynamic>[idx]);
      _callFn(setActiveCardId, <dynamic>[cardId]);
    };
    dynamic clearHover;
    clearHover = () {
      _callFn(setHoverIndex, <dynamic>[null]);
      _callFn(setActiveCardId, <dynamic>[null]);
    };
    return _toWidget(_AgBox(
      cls: _str(_cn(<dynamic>['surface-frame font-mono-num flex flex-col p-5', clsProp])),
      layout: 'col',
      useSurfaceFrame: true,
      children: _buildChildren(<dynamic>[
        _AgBox(
          cls: _str('mb-4 flex flex-wrap items-center justify-between gap-2'),
          layout: 'row',
          children: _buildChildren(<dynamic>[
            _AgBox(
              cls: _str('flex items-center gap-2'),
              layout: 'row',
              children: _buildChildren(<dynamic>[
                _AgLucideIcon(name: 'Activity', cls: _str('h-3.5 w-3.5'), sizeProp: null, colorProp: null, strokeWidthProp: null),
                _AgBox(
                  cls: _str('text-[13.5px] font-medium tracking-[-0.012em] text-[var(--fg-strong)]'),
                  layout: 'row',
                  inline: true,
                  children: <Widget>[_AgStyledText('Synchronized Telemetry', cls: _str('text-[13.5px] font-medium tracking-[-0.012em] text-[var(--fg-strong)]'))],
                ),
                _AgBox(
                  cls: _str('rounded-[5px] bg-[var(--chart-tile)] px-1.5 py-0.5 text-[10.5px] text-[var(--fg-muted)]'),
                  layout: 'row',
                  inline: true,
                  children: <Widget>[_AgInlineValue(value: (_bool(isScrubbing) ? 'Scrubbing · ${_str(activeTimestamp)}' : 'Live · ${_str(activeTimestamp)}'), cls: _str('rounded-[5px] bg-[var(--chart-tile)] px-1.5 py-0.5 text-[10.5px] text-[var(--fg-muted)]'))],
                ),
              ]),
            ),
            _AgBox(
              cls: _str('inline-flex items-center gap-0.5 rounded-[8px] bg-[var(--chart-tile)] p-0.5 text-[11.5px]'),
              layout: 'row',
              inline: true,
              children: _buildChildren(<dynamic>[
                _arrMap((<dynamic>['1h', '6h', '24h']), ([dynamic r]) {
                  dynamic active = (range == r);
                  return _AgBox(
                    cls: _str(_cn(<dynamic>['relative z-10 cursor-pointer rounded-[6px] px-2 py-0.5 font-medium transition-colors duration-150', (_bool(active) ? 'text-[var(--fg-strong)]' : 'text-[var(--fg-subtle)] hover:text-[var(--fg-muted)]')])),
                    layout: 'stack',
                    onClick: () {
                      _callFn(setRange, <dynamic>[r]);
                      _callFn(clearHover, <dynamic>[]);
                    },
                    isButton: true,
                    children: _buildChildren(<dynamic>[
                      (_bool(active) ? _AgPositioned(cls: _str('absolute inset-0 -z-10 rounded-[6px] bg-[var(--surface)] shadow-[var(--shadow-hairline)]'), style: null, animate: null, child: _AgBox(
                        cls: _str('absolute inset-0 -z-10 rounded-[6px] bg-[var(--surface)] shadow-[var(--shadow-hairline)]'),
                        layout: 'row',
                        inline: true,
                        children: const <Widget>[],
                      )) : null),
                      _AgBox(
                        cls: '',
                        layout: 'row',
                        inline: true,
                        children: <Widget>[_AgInlineValue(value: r, cls: '')],
                      ),
                    ]),
                  );
                }),
              ]),
            ),
          ]),
        ),
        _wrapPointerRegion(
          child: _AgBox(
            cls: _str('grid grid-cols-1 overflow-hidden rounded-[10px] shadow-[var(--shadow-hairline)] sm:grid-cols-2'),
            layout: 'grid:2',
            onPointerLeave: clearHover,
            children: _buildChildren(<dynamic>[
              _arrMap(computedMetrics, ([dynamic _mp0, dynamic cellIdx]) {
                final dynamic _b2 = _mp0;
                dynamic metric = _prop(_b2, 'metric');
                dynamic data = _prop(_b2, 'data');
                dynamic pts = _prop(_b2, 'pts');
                dynamic linePath = _prop(_b2, 'linePath');
                dynamic areaPath = _prop(_b2, 'areaPath');
                dynamic min = _prop(_b2, 'min');
                dynamic max = _prop(_b2, 'max');
                dynamic avg = _prop(_b2, 'avg');
                dynamic value = _idx(data, activeIdx);
                dynamic deltaPct = _num((_num(((_num(((_num(value) - _num(avg)))) / _num(avg)))) * _num(100))).round();
                dynamic glidePt = _callFn(samplePointAt, <dynamic>[pts, smoothIdx]);
                dynamic leftPct = (_num(((_num(_prop(glidePt, 'x')) / _num(SVG_W)))) * _num(100));
                dynamic topPct = (_num(((_num(_prop(glidePt, 'y')) / _num(SVG_H)))) * _num(100));
                dynamic tooltipSide = (_gt(leftPct, 54) ? 'left' : 'right');
                dynamic showPopover = _and(isScrubbing, () => (activeCardId == _prop(metric, 'id')));
                dynamic deltaPositiveIsGood = _and((_prop(metric, 'id') != 'latency'), () => (_prop(metric, 'id') != 'spend'));
                dynamic deltaTone = ((deltaPct == 0) ? 'bg-[var(--chart-tile)] text-[var(--fg-subtle)]' : (((_gt(deltaPct, 0)) == deltaPositiveIsGood) ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-400' : 'bg-amber-500/14 text-amber-700 dark:text-amber-300'));
                dynamic gradId = 'spark-fill-${_str(_prop(metric, 'id'))}-${_str(uid)}';
                return _AgBox(
                  cls: _str(_cn(<dynamic>['relative flex flex-col justify-between bg-[var(--surface)] p-3.5 transition-colors duration-150 hover:bg-[var(--surface-subtle)]', _and(_gt(cellIdx, 0), () => 'border-t border-[var(--hairline)]'), _and((cellIdx == 1), () => 'sm:border-t-0'), _and((_mod(cellIdx, 2) == 1), () => 'sm:border-l sm:border-[var(--hairline)]')])),
                  layout: 'col',
                  children: _buildChildren(<dynamic>[
                    _AgBox(
                      cls: _str('flex items-start justify-between gap-2'),
                      layout: 'row',
                      children: _buildChildren(<dynamic>[
                        _AgBox(
                          cls: '',
                          layout: 'col',
                          children: _buildChildren(<dynamic>[
                            _AgBox(
                              cls: _str('flex items-center gap-1.5 text-[11.5px] text-[var(--fg-subtle)]'),
                              layout: 'row',
                              children: _buildChildren(<dynamic>[
                                _AgBox(
                                  cls: _str('h-1.5 w-1.5 rounded-full'),
                                  layout: 'row',
                                  inline: true,
                                  style: <String, dynamic>{'backgroundColor': _prop(metric, 'stroke')},
                                  children: const <Widget>[],
                                ),
                                _AgBox(
                                  cls: '',
                                  layout: 'row',
                                  inline: true,
                                  children: <Widget>[_AgInlineValue(value: _prop(metric, 'label'), cls: '')],
                                ),
                              ]),
                            ),
                            _AgBox(
                              cls: _str('mt-1 text-[20px] leading-none font-medium tracking-[-0.025em] text-[var(--fg-strong)]'),
                              layout: 'col',
                              children: _buildChildren(<dynamic>[
                                ((_prop(metric, 'kind') == 'cost') ? _AgAnimatedCost(value: _num(value).toDouble(), decimals: _num(2).toInt(), cls: '') : _AgAnimatedCount(value: _num(value).toDouble(), prefix: _str(''), suffix: _str(_prop(metric, 'suffix')), cls: '')),
                              ]),
                            ),
                          ]),
                        ),
                        _AgBox(
                          cls: _str('flex flex-col items-end'),
                          layout: 'col',
                          children: _buildChildren(<dynamic>[
                            _AgBox(
                              cls: _str(_cn(<dynamic>['rounded-[5px] px-1.5 py-[1px] text-[10.5px] font-medium', deltaTone])),
                              layout: 'row',
                              inline: true,
                              children: <Widget>[_AgInlineValue(value: (_gt(deltaPct, 0) ? '+${_str(deltaPct)}%' : '${_str(deltaPct)}%'), cls: _str(_cn(<dynamic>['rounded-[5px] px-1.5 py-[1px] text-[10.5px] font-medium', deltaTone])))],
                            ),
                            _AgBox(cls: _str('mt-1 text-[10px] text-[var(--fg-subtle)]'), layout: 'col', children: <Widget>[_AgInlineValue(value: (_bool(isScrubbing) ? activeTimestamp : 'vs avg'), cls: _str('mt-1 text-[10px] text-[var(--fg-subtle)]'))]),
                          ]),
                        ),
                      ]),
                    ),
                    _wrapPointerRegion(
                      child: _AgBox(
                        cls: _str('relative mt-2.5 h-[62px] w-full cursor-crosshair touch-none select-none'),
                        layout: 'stack',
                        onPointerMove: ([dynamic e]) => _callFn(handlePointerMove, <dynamic>[_prop(metric, 'id'), e]),
                        onPointerLeave: () => _callFn(setActiveCardId, <dynamic>[null]),
                        onPointerDown: ([dynamic e]) => _callFn(handlePointerMove, <dynamic>[_prop(metric, 'id'), e]),
                        children: _buildChildren(<dynamic>[
                          _AgSvgView(viewBox: _str('0 0 ${_str(SVG_W)} ${_str(SVG_H)}'), width: null, height: null, cls: _str('block h-full w-full overflow-visible'), nodes: <dynamic>[_AgSvgNode('defs', <String, dynamic>{}, <dynamic>[_AgSvgNode('linearGradient', <String, dynamic>{'id': gradId, 'x1': '0', 'y1': '0', 'x2': '0', 'y2': '1'}, <dynamic>[_AgSvgNode('stop', <String, dynamic>{'offset': '0%', 'stopColor': _prop(metric, 'stroke'), 'stopOpacity': '0.16'}, <dynamic>[]), _AgSvgNode('stop', <String, dynamic>{'offset': '100%', 'stopColor': _prop(metric, 'stroke'), 'stopOpacity': '0'}, <dynamic>[])])]), _arrMap(GRID_FRACTIONS, ([dynamic fraction]) {
                            dynamic y = _add(PAD_TOP, (_num(INNER_H) * _num(fraction)));
                            dynamic isZero = (fraction == 1);
                            return _AgSvgNode('line', <String, dynamic>{'x1': PAD_X, 'x2': (_num(SVG_W) - _num(PAD_X)), 'y1': y, 'y2': y, 'stroke': (_bool(isZero) ? 'var(--chart-axis-zero)' : 'var(--chart-grid)'), 'strokeWidth': '1', 'shapeRendering': 'crispEdges'}, <dynamic>[]);
                          }), _AgSvgNode('path', <String, dynamic>{'d': areaPath, 'fill': 'url(#${_str(gradId)})', 'animate': <String, dynamic>{'opacity': 1}}, <dynamic>[]), _AgSvgNode('path', <String, dynamic>{'d': linePath, 'fill': 'none', 'stroke': 'var(--surface)', 'strokeWidth': '4', 'strokeLinecap': 'round', 'strokeLinejoin': 'round', 'vectorEffect': 'non-scaling-stroke', 'animate': <String, dynamic>{'pathLength': 1}}, <dynamic>[]), _AgSvgNode('path', <String, dynamic>{'d': linePath, 'fill': 'none', 'stroke': _prop(metric, 'stroke'), 'strokeWidth': '1.75', 'strokeLinecap': 'round', 'strokeLinejoin': 'round', 'vectorEffect': 'non-scaling-stroke', 'animate': <String, dynamic>{'pathLength': 1}}, <dynamic>[])]),
                          (_bool(isScrubbing) ? _AgPositioned(cls: _str('pointer-events-none absolute z-10 w-[1px] border-l border-dashed border-zinc-500/45 dark:border-zinc-400/45'), style: <String, dynamic>{'left': '${_str(leftPct)}%', 'top': '${_str((_num(((_num(PAD_TOP) / _num(SVG_H)))) * _num(100)))}%', 'bottom': '${_str((_num(((_num(PAD_BOTTOM) / _num(SVG_H)))) * _num(100)))}%'}, animate: null, child: _AgBox(
                            cls: _str('pointer-events-none absolute z-10 w-[1px] border-l border-dashed border-zinc-500/45 dark:border-zinc-400/45'),
                            layout: 'col',
                            style: <String, dynamic>{'left': '${_str(leftPct)}%', 'top': '${_str((_num(((_num(PAD_TOP) / _num(SVG_H)))) * _num(100)))}%', 'bottom': '${_str((_num(((_num(PAD_BOTTOM) / _num(SVG_H)))) * _num(100)))}%'},
                            children: const <Widget>[],
                          )) : null),
                          _AgPositioned(cls: _str('pointer-events-none absolute z-20 h-[9px] w-[9px] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 bg-[var(--surface)] shadow-[0_0_0_2px_var(--surface)]'), style: <String, dynamic>{'left': '${_str(leftPct)}%', 'top': '${_str(topPct)}%', 'borderColor': _prop(metric, 'stroke'), 'opacity': (_bool(isScrubbing) ? 1 : 0.9)}, animate: null, child: _AgBox(
                            cls: _str('pointer-events-none absolute z-20 h-[9px] w-[9px] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 bg-[var(--surface)] shadow-[0_0_0_2px_var(--surface)]'),
                            layout: 'col',
                            style: <String, dynamic>{'left': '${_str(leftPct)}%', 'top': '${_str(topPct)}%', 'borderColor': _prop(metric, 'stroke'), 'opacity': (_bool(isScrubbing) ? 1 : 0.9)},
                            children: const <Widget>[],
                          )),
                          (_bool(showPopover) ? _AgPositioned(cls: _str('chart-tooltip-popover pointer-events-none absolute z-30 min-w-[132px] px-2.5 py-2 text-[11px]'), style: <String, dynamic>{'left': ((tooltipSide == 'left') ? 'calc(${_str(leftPct)}% - 12px)' : 'calc(${_str(leftPct)}% + 12px)'), 'top': '2px', 'transform': ((tooltipSide == 'left') ? 'translateX(-100%)' : 'translateX(0)')}, animate: null, child: _AgBox(
                            cls: _str('chart-tooltip-popover pointer-events-none absolute z-30 min-w-[132px] px-2.5 py-2 text-[11px]'),
                            layout: 'col',
                            style: <String, dynamic>{'left': ((tooltipSide == 'left') ? 'calc(${_str(leftPct)}% - 12px)' : 'calc(${_str(leftPct)}% + 12px)'), 'top': '2px', 'transform': ((tooltipSide == 'left') ? 'translateX(-100%)' : 'translateX(0)')},
                            children: _buildChildren(<dynamic>[
                              _AgBox(cls: _str('text-[10px] text-[var(--fg-subtle)]'), layout: 'col', children: <Widget>[_AgInlineValue(value: activeTimestamp, cls: _str('text-[10px] text-[var(--fg-subtle)]'))]),
                              _AgBox(
                                cls: _str('mt-1 flex items-center justify-between gap-2.5'),
                                layout: 'row',
                                children: _buildChildren(<dynamic>[
                                  _AgBox(
                                    cls: _str('inline-flex items-center gap-1.5 text-[var(--fg-muted)]'),
                                    layout: 'row',
                                    inline: true,
                                    children: _buildChildren(<dynamic>[
                                      _AgBox(
                                        cls: _str('h-1.5 w-1.5 rounded-full'),
                                        layout: 'row',
                                        inline: true,
                                        style: <String, dynamic>{'backgroundColor': _prop(metric, 'stroke')},
                                        children: const <Widget>[],
                                      ),
                                      _invokeMethod(metric, 'formatCompact', <dynamic>[value]),
                                    ]),
                                  ),
                                  _AgBox(
                                    cls: _str(_cn(<dynamic>['text-[10px] font-medium', ((deltaPct == 0) ? 'text-[var(--fg-subtle)]' : (((_gt(deltaPct, 0)) == deltaPositiveIsGood) ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-300'))])),
                                    layout: 'row',
                                    inline: true,
                                    children: <Widget>[_AgInlineValue(value: (_gt(deltaPct, 0) ? '+${_str(deltaPct)}%' : '${_str(deltaPct)}%'), cls: _str(_cn(<dynamic>['text-[10px] font-medium', ((deltaPct == 0) ? 'text-[var(--fg-subtle)]' : (((_gt(deltaPct, 0)) == deltaPositiveIsGood) ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-300'))])))],
                                  ),
                                ]),
                              ),
                            ]),
                          )) : null),
                        ]),
                      ),
                      cls: _str('relative mt-2.5 h-[62px] w-full cursor-crosshair touch-none select-none'),
                      onClick: null,
                      onEnter: null,
                      onLeave: () => _callFn(setActiveCardId, <dynamic>[null]),
                      onMove: ([dynamic e]) => _callFn(handlePointerMove, <dynamic>[_prop(metric, 'id'), e]),
                      onDown: ([dynamic e]) => _callFn(handlePointerMove, <dynamic>[_prop(metric, 'id'), e]),
                      onUp: null,
                      onCancel: null,
                    ),
                    _AgBox(
                      cls: _str('mt-2.5 grid grid-cols-3 gap-1 border-t border-[var(--hairline)] pt-2 text-[10.5px]'),
                      layout: 'grid:3',
                      children: _buildChildren(<dynamic>[
                        _AgBox(
                          cls: _str('flex items-center justify-between sm:block'),
                          layout: 'row',
                          children: _buildChildren(<dynamic>[
                            _AgBox(
                              cls: _str('text-[var(--fg-subtle)]'),
                              layout: 'row',
                              inline: true,
                              children: <Widget>[_AgStyledText('Low', cls: _str('text-[var(--fg-subtle)]'))],
                            ),
                            _AgBox(
                              cls: _str('font-medium text-[var(--fg-muted)]'),
                              layout: 'row',
                              inline: true,
                              children: <Widget>[_AgInlineValue(value: _invokeMethod(metric, 'formatCompact', <dynamic>[min]), cls: _str('font-medium text-[var(--fg-muted)]'))],
                            ),
                          ]),
                        ),
                        _AgBox(
                          cls: _str('flex items-center justify-between sm:block sm:text-center'),
                          layout: 'row',
                          children: _buildChildren(<dynamic>[
                            _AgBox(
                              cls: _str('text-[var(--fg-subtle)]'),
                              layout: 'row',
                              inline: true,
                              children: <Widget>[_AgStyledText('Avg', cls: _str('text-[var(--fg-subtle)]'))],
                            ),
                            _AgBox(
                              cls: _str('font-medium text-[var(--fg-muted)]'),
                              layout: 'row',
                              inline: true,
                              children: <Widget>[_AgInlineValue(value: _invokeMethod(metric, 'formatCompact', <dynamic>[avg]), cls: _str('font-medium text-[var(--fg-muted)]'))],
                            ),
                          ]),
                        ),
                        _AgBox(
                          cls: _str('flex items-center justify-between sm:block sm:text-right'),
                          layout: 'row',
                          children: _buildChildren(<dynamic>[
                            _AgBox(
                              cls: _str('text-[var(--fg-subtle)]'),
                              layout: 'row',
                              inline: true,
                              children: <Widget>[_AgStyledText('Peak', cls: _str('text-[var(--fg-subtle)]'))],
                            ),
                            _AgBox(
                              cls: _str('font-medium text-[var(--fg)]'),
                              layout: 'row',
                              inline: true,
                              children: <Widget>[_AgInlineValue(value: _invokeMethod(metric, 'formatCompact', <dynamic>[max]), cls: _str('font-medium text-[var(--fg)]'))],
                            ),
                          ]),
                        ),
                      ]),
                    ),
                  ]),
                );
              }),
            ]),
          ),
          cls: _str('grid grid-cols-1 overflow-hidden rounded-[10px] shadow-[var(--shadow-hairline)] sm:grid-cols-2'),
          onClick: null,
          onEnter: null,
          onLeave: clearHover,
          onMove: null,
          onDown: null,
          onUp: null,
          onCancel: null,
        ),
      ]),
    ));
  }
}

class _AgUnset {
  const _AgUnset();
}

const _AgUnset _kUnset = _AgUnset();
final math.Random _rng = math.Random();
final Map<String, String> _localStorageData = <String, String>{};
final Map<String, dynamic> _localStorage = <String, dynamic>{
  'getItem': ([dynamic k]) => _localStorageData[_str(k)],
  'setItem': ([dynamic k, dynamic v]) => _localStorageData[_str(k)] = _str(v),
  'removeItem': ([dynamic k]) => _localStorageData.remove(_str(k)),
  'clear': () => _localStorageData.clear(),
};

class _AgBrowserStub {
  void observe([dynamic _]) {}
  void unobserve([dynamic _]) {}
  void disconnect() {}
  void abort() {}
}

class _AgRegExp {
  const _AgRegExp(this.re, this.global);
  final RegExp re;
  final bool global;
}

_AgRegExp _regex(String pattern, String flags) {
  return _AgRegExp(
    RegExp(
      pattern,
      caseSensitive: !flags.contains('i'),
      multiLine: flags.contains('m'),
      dotAll: flags.contains('s'),
    ),
    flags.contains('g'),
  );
}

class _AgRef {
  _AgRef(this._value, this.name);
  dynamic _value;
  final String name;
  final GlobalKey key = GlobalKey();
  ScrollController? _scrollCtrl;
  double _virtualScrollLeft = 0.0;
  double _virtualScrollTop = 0.0;

  ScrollController get scrollController => _scrollCtrl ??= ScrollController();

  void dispose() {
    _scrollCtrl?.dispose();
    _scrollCtrl = null;
  }

  dynamic get current => _value ?? _AgDomEl(this);
  set current(dynamic next) => _value = next;

  Size measureSize([Size fallback = const Size(320.0, 186.0)]) {
    final ctx = key.currentContext;
    if (ctx != null) {
      final ro = ctx.findRenderObject();
      if (ro is RenderBox && ro.hasSize) return ro.size;
    }
    return fallback;
  }
}

class _AgDomEl {
  const _AgDomEl(this.ref);
  final _AgRef ref;

  Map<String, dynamic> getRect() {
    final sz = ref.measureSize();
    return <String, dynamic>{
      'left': 0.0,
      'top': 0.0,
      'width': sz.width,
      'height': sz.height,
      'right': sz.width,
      'bottom': sz.height,
      'x': 0.0,
      'y': 0.0,
    };
  }

  dynamic prop(String k) {
    final sz = ref.measureSize();
    final sc = ref._scrollCtrl;
    final hasSc = sc != null && sc.hasClients;
    switch (k) {
      case 'clientWidth':
      case 'offsetWidth':
        return sz.width;
      case 'scrollWidth':
        return hasSc ? sz.width + sc.position.maxScrollExtent : sz.width;
      case 'clientHeight':
      case 'offsetHeight':
        return sz.height;
      case 'scrollHeight':
        return hasSc ? sz.height + sc.position.maxScrollExtent : sz.height;
      case 'scrollLeft':
        return hasSc ? sc.offset : ref._virtualScrollLeft;
      case 'scrollTop':
        return hasSc ? sc.offset : ref._virtualScrollTop;
      case 'dataset':
      case 'style':
        return <String, dynamic>{};
      case 'classList':
        return <String, dynamic>{
          'add': ([dynamic _]) {},
          'remove': ([dynamic _]) {},
          'toggle': ([dynamic _]) => false,
          'contains': ([dynamic _]) => false,
        };
      default:
        return null;
    }
  }

  dynamic invoke(String method, List<dynamic> args) {
    switch (method) {
      case 'getBoundingClientRect':
        return getRect();
      case 'scrollBy':
        double dx = 0.0;
        double dy = 0.0;
        if (args.isNotEmpty && args[0] is Map) {
          dx = _num((args[0] as Map)['left']).toDouble();
          dy = _num((args[0] as Map)['top']).toDouble();
        } else {
          if (args.isNotEmpty) dx = _num(args[0]).toDouble();
          if (args.length > 1) dy = _num(args[1]).toDouble();
        }
        final sc = ref._scrollCtrl;
        if (sc != null && sc.hasClients) {
          final delta = dx != 0.0 ? dx : dy;
          final target = (sc.offset + delta).clamp(0.0, sc.position.maxScrollExtent);
          sc.animateTo(
            target,
            duration: const Duration(milliseconds: 240),
            curve: AgentUiTokens.silkyCurve,
          );
        } else {
          ref._virtualScrollLeft = math.max(0.0, ref._virtualScrollLeft + dx);
          ref._virtualScrollTop = math.max(0.0, ref._virtualScrollTop + dy);
        }
        return null;
      case 'scrollTo':
        double? nx;
        double? ny;
        if (args.isNotEmpty && args[0] is Map) {
          final m = args[0] as Map;
          if (m['left'] != null) nx = _num(m['left']).toDouble();
          if (m['top'] != null) ny = _num(m['top']).toDouble();
        } else {
          if (args.isNotEmpty && args[0] != null) nx = _num(args[0]).toDouble();
          if (args.length > 1 && args[1] != null) ny = _num(args[1]).toDouble();
        }
        final sc = ref._scrollCtrl;
        if (sc != null && sc.hasClients) {
          final target = (nx ?? ny ?? 0.0).clamp(0.0, sc.position.maxScrollExtent);
          sc.animateTo(
            target,
            duration: const Duration(milliseconds: 240),
            curve: AgentUiTokens.silkyCurve,
          );
        } else {
          if (nx != null) ref._virtualScrollLeft = math.max(0.0, nx);
          if (ny != null) ref._virtualScrollTop = math.max(0.0, ny);
        }
        return null;
      case 'hasPointerCapture':
        return false;
      case 'contains':
        return true;
      case 'querySelectorAll':
        return const <dynamic>[];
      case 'closest':
      case 'querySelector':
      case 'getAttribute':
      case 'setAttribute':
      case 'removeAttribute':
      case 'scrollIntoView':
      case 'focus':
      case 'blur':
      case 'click':
      case 'select':
      case 'setPointerCapture':
      case 'releasePointerCapture':
      case 'addEventListener':
      case 'removeEventListener':
        return null;
      default:
        return null;
    }
  }
}


class _AgSpringDamperSlot {
  _AgSpringDamperSlot(double initial)
      : x = initial,
        v = 0.0,
        goal = initial,
        lastMicros = DateTime.now().microsecondsSinceEpoch;

  double x;
  double v;
  double goal;
  double halfLifeSec = 0.085;
  double precision = 0.002;
  bool active = false;
  int lastMicros;
}

/// Exact analytical closed-form Daniel Holden critically damped spring step (frame-rate-independent).
(double, double) stepCriticallyDampedSpring(
  double x,
  double v,
  double goal,
  double halfLifeSec,
  double dtSec,
) {
  if (halfLifeSec < 1e-4 || dtSec <= 0.0) {
    return (goal, 0.0);
  }
  const double ln2x4 = 2.772588722239781;
  final double y = ln2x4 / halfLifeSec;
  final double j0 = x - goal;
  final double j1 = v + j0 * y;
  final double decay = math.exp(-y * dtSec);
  return (
    decay * (j0 + j1 * dtSec) + goal,
    decay * (v - j1 * y * dtSec),
  );
}

Map<String, double> _stepCriticallyDampedSpringMap(
  dynamic stateArg,
  dynamic goalArg,
  dynamic halfLifeArg,
  dynamic dtArg,
) {
  final double sx = _num(_prop(stateArg, 'x')).toDouble();
  final double sv = _num(_prop(stateArg, 'v')).toDouble();
  final (double nx, double nv) = stepCriticallyDampedSpring(
    sx,
    sv,
    _num(goalArg).toDouble(),
    _num(halfLifeArg).toDouble(),
    _num(dtArg).toDouble(),
  );
  return <String, double>{'x': nx, 'v': nv};
}








/// Base StatefulWidget State providing Hook-equivalent state, effect, ref, and spring slots.
abstract class _AgComponentState<T extends StatefulWidget> extends State<T> {
  final Map<int, dynamic> _stateSlots = <int, dynamic>{};
  final Set<int> _stateInited = <int>{};
  final Map<int, _AgRef> _refSlots = <int, _AgRef>{};
  final Map<int, List<dynamic>?> _effectDeps = <int, List<dynamic>?>{};
  final Set<int> _effectInited = <int>{};
  final Map<int, dynamic Function()> _pendingEffects = <int, dynamic Function()>{};
  final Map<int, dynamic> _effectCleanups = <int, dynamic>{};
  final Map<int, List<Timer>> _effectTimers = <int, List<Timer>>{};
  final Set<Timer> _allTimers = <Timer>{};
  
  final Map<int, _AgSpringDamperSlot> _dampedSlots = <int, _AgSpringDamperSlot>{};
  Timer? _dampedSpringTimer;
  
  
  
  bool _effectFlushScheduled = false;
  int _activeEffectSlot = -1;
  bool _autoPlayActive = true;

  void _yieldToUser([dynamic _]) {
    if (!_autoPlayActive || !mounted) return;
    setState(() => _autoPlayActive = false);
  }

  void _resumeAutoPlay([dynamic _]) {
    if (_autoPlayActive || !mounted) return;
    setState(() => _autoPlayActive = true);
  }

  dynamic _useStateVal(int slot, dynamic Function() init) {
    if (!_stateInited.contains(slot)) {
      _stateInited.add(slot);
      final raw = init();
      _stateSlots[slot] = raw is Function ? raw() : raw;
    }
    return _stateSlots[slot];
  }

  dynamic Function([dynamic]) _useStateSetter(int slot) {
    return ([dynamic next]) {
      if (!mounted) return;
      final cur = _stateSlots[slot];
      final resolved = next is Function ? _callFn(next, <dynamic>[cur]) : next;
      if (identical(cur, resolved) || cur == resolved) return;
      setState(() {
        _stateSlots[slot] = resolved;
      });
    };
  }

  _AgRef _useRefSlot(int slot, dynamic Function() init, String name) {
    return _refSlots.putIfAbsent(slot, () => _AgRef(init(), name));
  }

  
  double _useCriticallyDampedValue(
    int slot,
    dynamic targetArg, [
    dynamic halfLifeArg = 0.085,
    dynamic precisionArg = 0.002,
  ]) {
    final double rawGoal = _num(targetArg).toDouble();
    final double goal = rawGoal.isFinite ? rawGoal : 0.0;
    final _AgSpringDamperSlot? existing = _dampedSlots[slot];
    if (existing == null) {
      final created = _AgSpringDamperSlot(goal)
        ..halfLifeSec = math.max(0.012, _num(halfLifeArg).toDouble())
        ..precision = math.max(1e-5, _num(precisionArg).toDouble());
      _dampedSlots[slot] = created;
      return goal;
    }
    existing.halfLifeSec = math.max(0.012, _num(halfLifeArg).toDouble());
    existing.precision = math.max(1e-5, _num(precisionArg).toDouble());
    if ((existing.goal - goal).abs() > existing.precision * 0.5) {
      existing.goal = goal;
      if (!existing.active) {
        existing.active = true;
        existing.lastMicros = DateTime.now().microsecondsSinceEpoch;
      }
      _ensureDampedSpringTicker();
    } else if (existing.active) {
      _ensureDampedSpringTicker();
    }
    return existing.x;
  }

  double _useOlaValue(
    int slot,
    dynamic targetArg, [
    dynamic durationMsArg = 220,
    dynamic precisionArg = 0.002,
  ]) {
    final double durMs = _num(durationMsArg).toDouble().clamp(16.0, 2400.0);
    final double halfLifeSec = (durMs / 1000.0) * 0.36;
    return _useCriticallyDampedValue(slot, targetArg, halfLifeSec, precisionArg);
  }

  Map<String, double> _useOlaPoint(
    int slotX,
    int slotY,
    dynamic xArg,
    dynamic yArg, [
    dynamic durationMsArg = 200,
  ]) {
    final double dx = _useOlaValue(slotX, xArg, durationMsArg, 0.02);
    final double dy = _useOlaValue(slotY, yArg, durationMsArg, 0.02);
    return <String, double>{'x': dx, 'y': dy};
  }

  void _ensureDampedSpringTicker() {
    if (_dampedSpringTimer != null) return;
    _dampedSpringTimer = Timer.periodic(const Duration(milliseconds: 16), _tickDampedSprings);
  }

  void _tickDampedSprings(Timer timer) {
    if (!mounted) {
      timer.cancel();
      _dampedSpringTimer = null;
      return;
    }
    final int nowMicros = DateTime.now().microsecondsSinceEpoch;
    bool anyActive = false;
    bool anyChanged = false;
    for (final s in _dampedSlots.values) {
      if (!s.active) continue;
      final double dt = ((nowMicros - s.lastMicros) / 1000000.0).clamp(0.001, 0.064);
      s.lastMicros = nowMicros;
      final (double nx, double nv) = stepCriticallyDampedSpring(
        s.x,
        s.v,
        s.goal,
        s.halfLifeSec,
        dt,
      );
      if ((nx - s.goal).abs() <= s.precision && nv.abs() <= s.precision * 10.0) {
        if (s.x != s.goal || s.v != 0.0) anyChanged = true;
        s.x = s.goal;
        s.v = 0.0;
        s.active = false;
      } else {
        s.x = nx;
        s.v = nv;
        anyActive = true;
        anyChanged = true;
      }
    }
    if (!anyActive) {
      timer.cancel();
      _dampedSpringTimer = null;
    }
    if (anyChanged && mounted) {
      setState(() {});
    }
  }
  

  

  void _useEffectSlot(int slot, dynamic Function() effectFn, dynamic rawDeps) {
    final List<dynamic>? deps = rawDeps is List ? List<dynamic>.from(rawDeps) : null;
    final bool changed = !_effectInited.contains(slot) || !_depsEqual(_effectDeps[slot], deps);
    if (changed) {
      _effectInited.add(slot);
      _effectDeps[slot] = deps;
      _pendingEffects[slot] = effectFn;
      if (!_effectFlushScheduled) {
        _effectFlushScheduled = true;
        WidgetsBinding.instance.addPostFrameCallback((_) => _flushPendingEffects());
      }
    }
  }

  bool _depsEqual(List<dynamic>? a, List<dynamic>? b) {
    if (a == null || b == null) return false;
    if (a.length != b.length) return false;
    for (var i = 0; i < a.length; i++) {
      if (a[i] != b[i]) return false;
    }
    return true;
  }

  void _cleanupEffectSlot(int slot) {
    final timers = _effectTimers.remove(slot);
    if (timers != null) {
      for (final t in timers) {
        t.cancel();
        _allTimers.remove(t);
      }
    }
    final cleanup = _effectCleanups.remove(slot);
    if (cleanup is Function) {
      _callFn(cleanup, const <dynamic>[]);
    }
  }

  void _flushPendingEffects() {
    _effectFlushScheduled = false;
    if (!mounted || _pendingEffects.isEmpty) return;
    final entries = _pendingEffects.entries.toList();
    _pendingEffects.clear();
    for (final entry in entries) {
      if (!mounted) return;
      _cleanupEffectSlot(entry.key);
      final prevSlot = _activeEffectSlot;
      _activeEffectSlot = entry.key;
      try {
        final cleanup = entry.value();
        if (cleanup is Function) {
          _effectCleanups[entry.key] = cleanup;
        }
      } finally {
        _activeEffectSlot = prevSlot;
      }
    }
  }

  Timer _registerTimer(Timer t) {
    _allTimers.add(t);
    if (_activeEffectSlot >= 0) {
      (_effectTimers[_activeEffectSlot] ??= <Timer>[]).add(t);
    }
    return t;
  }

  Timer _setInterval(dynamic cb, dynamic ms) {
    final dur = Duration(milliseconds: math.max(16, _num(ms).round()));
    return _registerTimer(Timer.periodic(dur, (_) {
      if (!mounted) return;
      _callFn(cb, const <dynamic>[]);
    }));
  }

  Timer _setTimeout(dynamic cb, dynamic ms) {
    final dur = Duration(milliseconds: math.max(0, _num(ms).round()));
    late final Timer t;
    t = _registerTimer(Timer(dur, () {
      _allTimers.remove(t);
      if (!mounted) return;
      _callFn(cb, const <dynamic>[]);
    }));
    return t;
  }

  Timer _requestFrame(dynamic cb) {
    return _setTimeout(() => _callFn(cb, <dynamic>[DateTime.now().millisecondsSinceEpoch]), 16);
  }

  void _clearTimer(dynamic t) {
    if (t is Timer) {
      t.cancel();
      _allTimers.remove(t);
    }
  }

  

  @override
  void dispose() {
    
    _dampedSpringTimer?.cancel();
    _dampedSpringTimer = null;
    
    
    for (final slot in _effectInited.toList()) {
      _cleanupEffectSlot(slot);
    }
    for (final t in _allTimers.toList()) {
      t.cancel();
    }
    _allTimers.clear();
    for (final r in _refSlots.values) {
      r.dispose();
    }
    
    super.dispose();
  }
}

Map<String, dynamic>? _nonEmptyProps(Map<String, dynamic> p) => p.isEmpty ? null : p;

bool _bool(dynamic v) {
  if (v == null) return false;
  if (v is bool) return v;
  if (v is num) return v != 0 && !v.isNaN;
  if (v is String) return v.isNotEmpty;
  return true;
}

num _num(dynamic v) {
  
  if (v == null) return 0;
  if (v is num) return v;
  if (v is bool) return v ? 1 : 0;
  if (v is String) {
    final s = v.trim();
    if (s.isEmpty) return 0;
    return num.tryParse(s) ?? 0;
  }
  return 0;
}

String _str(dynamic v) {
  
  if (v == null) return '';
  if (v is String) return v;
  if (v is double) {
    if (v == v.roundToDouble() && v.isFinite) return v.toInt().toString();
    return v.toString();
  }
  return v.toString();
}

String _jsxStr(dynamic v) {
  
  if (v == null || v is bool) return '';
  return _str(v);
}

bool _isNaN(dynamic v) {
  if (v == null) return true;
  if (v is num) return v.isNaN;
  if (v is String) return num.tryParse(v.trim()) == null;
  return true;
}

bool _isInteger(dynamic v) => v is int || (v is double && v.isFinite && v == v.truncateToDouble());

String _typeof(dynamic v) {
  if (v == null) return 'undefined';
  if (v is bool) return 'boolean';
  if (v is num) return 'number';
  if (v is String) return 'string';
  if (v is Function) return 'function';
  return 'object';
}

dynamic _and(dynamic a, dynamic Function() b) => _bool(a) ? b() : a;
dynamic _or(dynamic a, dynamic Function() b) => _bool(a) ? a : b();

dynamic _add(dynamic a, dynamic b) {
  
  if (a is num && b is num) return a + b;
  if (a is String || b is String) return '${_str(a)}${_str(b)}';
  return _num(a) + _num(b);
}

num _mod(dynamic a, dynamic b) {
  final den = _num(b);
  if (den == 0) return 0;
  return _num(a).remainder(den);
}

bool _lt(dynamic a, dynamic b) => (a is String && b is String) ? a.compareTo(b) < 0 : _num(a) < _num(b);
bool _lte(dynamic a, dynamic b) => (a is String && b is String) ? a.compareTo(b) <= 0 : _num(a) <= _num(b);
bool _gt(dynamic a, dynamic b) => (a is String && b is String) ? a.compareTo(b) > 0 : _num(a) > _num(b);
bool _gte(dynamic a, dynamic b) => (a is String && b is String) ? a.compareTo(b) >= 0 : _num(a) >= _num(b);

int _len(dynamic v) {
  if (v == null) return 0;
  if (v is List) return v.length;
  if (v is String) return v.length;
  if (v is Iterable) return v.length;
  if (v is Map) return v.length;
  return 0;
}

dynamic _refCurrent(dynamic r) {
  if (r is _AgRef) return r.current;
  return _prop(r, 'current');
}

dynamic _prop(dynamic obj, String key) {
  if (obj == null) return null;
  if (obj is Map) return obj[key];
  if (obj is _AgRef && key == 'current') return obj.current;
  if (obj is _AgDomEl) return obj.prop(key);
  
  if (key == 'length') return _len(obj);
  if (key == 'size' && (obj is Set || obj is Map)) return _len(obj);
  return null;
}

dynamic _setProp(dynamic obj, String key, dynamic val) {
  if (obj is Map) {
    obj[key] = val;
  } else if (obj is _AgRef && key == 'current') {
    obj.current = val;
  }
  return val;
}

bool _deleteProp(dynamic obj, dynamic key) {
  if (obj is Map) {
    obj.remove(key);
    obj.remove(_str(key));
  }
  return true;
}

bool _inOp(dynamic key, dynamic obj) {
  if (obj is Map) return obj.containsKey(key) || obj.containsKey(_str(key));
  if (obj is List) {
    final i = _num(key).toInt();
    return i >= 0 && i < obj.length;
  }
  return false;
}

dynamic _idx(dynamic obj, dynamic key) {
  if (obj == null) return null;
  if (obj is List) {
    final i = _num(key).toInt();
    return (i >= 0 && i < obj.length) ? obj[i] : null;
  }
  if (obj is String) {
    final i = _num(key).toInt();
    return (i >= 0 && i < obj.length) ? obj[i] : '';
  }
  if (obj is Map) {
    if (obj.containsKey(key)) return obj[key];
    return obj[_str(key)];
  }
  return null;
}

dynamic _setIdx(dynamic obj, dynamic key, dynamic val) {
  if (obj is List) {
    final i = _num(key).toInt();
    if (i >= 0 && i < obj.length) {
      obj[i] = val;
    } else if (i == obj.length) {
      obj.add(val);
    }
  } else if (obj is Map) {
    obj[_str(key)] = val;
  }
  return val;
}

List<dynamic> _asList(dynamic v) {
  if (v == null) return <dynamic>[];
  if (v is List<dynamic>) return v;
  if (v is Iterable) return v.toList();
  if (v is String) return v.split('');
  return <dynamic>[];
}

Map<String, dynamic> _asMap(dynamic v) {
  if (v is Map<String, dynamic>) return v;
  if (v is Map) {
    return v.map((dynamic k, dynamic val) => MapEntry(_str(k), val));
  }
  return <String, dynamic>{};
}

Map<String, dynamic> _omitKeys(dynamic v, List<String> keys) {
  final m = Map<String, dynamic>.from(_asMap(v));
  for (final k in keys) {
    m.remove(k);
  }
  return m;
}

List<String> _objKeys(dynamic o) => _asMap(o).keys.toList();
List<dynamic> _objValues(dynamic o) => _asMap(o).values.toList();
List<List<dynamic>> _objEntries(dynamic o) =>
    _asMap(o).entries.map((e) => <dynamic>[e.key, e.value]).toList();

Map<String, dynamic> _objFromEntries(dynamic entries) {
  final out = <String, dynamic>{};
  for (final pair in _asList(entries)) {
    out[_str(_idx(pair, 0))] = _idx(pair, 1);
  }
  return out;
}

Map<String, dynamic> _objAssign(List<dynamic> objs) {
  final target = objs.isNotEmpty && objs.first is Map<String, dynamic>
      ? objs.first as Map<String, dynamic>
      : <String, dynamic>{};
  for (var i = 0; i < objs.length; i++) {
    if (i == 0 && identical(target, objs.first)) continue;
    target.addAll(_asMap(objs[i]));
  }
  return target;
}

List<dynamic> _arrayFrom(dynamic src, dynamic mapFn) {
  List<dynamic> base;
  if (src is Iterable) {
    base = src.toList();
  } else if (src is String) {
    base = src.split('');
  } else if (src is Map && src.containsKey('length')) {
    final n = _num(src['length']).toInt().clamp(0, 10000);
    base = List<dynamic>.filled(n, null, growable: true);
  } else {
    base = <dynamic>[];
  }
  if (mapFn is Function) return _arrMap(base, mapFn);
  return base;
}

List<dynamic> _newArray(List<dynamic> args) {
  if (args.length == 1 && args.first is num) {
    return List<dynamic>.filled(_num(args.first).toInt().clamp(0, 10000), null, growable: true);
  }
  return List<dynamic>.from(args);
}

List<int> _newTypedArray(dynamic n) => List<int>.filled(_num(n).toInt().clamp(0, 10000), 0);

List<int> _fillRandomBytes(dynamic arr) {
  if (arr is List<int>) {
    for (var i = 0; i < arr.length; i++) {
      arr[i] = _rng.nextInt(256);
    }
    return arr;
  }
  return <int>[];
}

Set<dynamic> _makeSet(dynamic init) {
  if (init is Iterable) return Set<dynamic>.from(init);
  return <dynamic>{};
}

Map<dynamic, dynamic> _makeMap(dynamic init) {
  final m = <dynamic, dynamic>{};
  if (init is Iterable) {
    for (final e in init) {
      m[_idx(e, 0)] = _idx(e, 1);
    }
  }
  return m;
}

DateTime _makeDate(List<dynamic> args) {
  if (args.isEmpty) return DateTime.now();
  final a0 = args.first;
  if (a0 is num) return DateTime.fromMillisecondsSinceEpoch(a0.round());
  if (a0 is String) return DateTime.tryParse(a0) ?? DateTime.now();
  if (a0 is DateTime) return a0;
  return DateTime.now();
}

dynamic _dateMethod(dynamic d, String method) {
  final dt = d is DateTime ? d : DateTime.now();
  switch (method) {
    case 'getHours':
      return dt.hour;
    case 'getMinutes':
      return dt.minute;
    case 'getSeconds':
      return dt.second;
    case 'getMilliseconds':
      return dt.millisecond;
    case 'getFullYear':
      return dt.year;
    case 'getMonth':
      return dt.month - 1;
    case 'getDate':
      return dt.day;
    case 'getDay':
      return dt.weekday % 7;
    case 'getTime':
      return dt.millisecondsSinceEpoch;
    case 'toISOString':
      return dt.toUtc().toIso8601String();
    case 'toLocaleTimeString':
      return '${dt.hour.toString().padLeft(2, '0')}:${dt.minute.toString().padLeft(2, '0')}:${dt.second.toString().padLeft(2, '0')}';
    case 'toLocaleDateString':
      return '${dt.year}-${dt.month.toString().padLeft(2, '0')}-${dt.day.toString().padLeft(2, '0')}';
    default:
      return dt.toIso8601String();
  }
}

Map<String, dynamic> _parseUrl(dynamic raw) {
  final s = _str(raw).trim();
  final uri = Uri.tryParse(s);
  if (uri == null || uri.host.isEmpty) {
    throw FormatException('Invalid URL: $s');
  }
  return <String, dynamic>{
    'hostname': uri.host,
    'host': uri.authority,
    'pathname': uri.path.isEmpty ? '/' : uri.path,
    'protocol': '${uri.scheme}:',
    'origin': '${uri.scheme}://${uri.authority}',
    'href': s,
    'search': uri.hasQuery ? '?${uri.query}' : '',
  };
}



Future<void> _copyToClipboard(dynamic text) async {
  try {
    await Clipboard.setData(ClipboardData(text: _str(text)));
  } catch (_) {}
}

Map<String, dynamic> _getRect(dynamic target) {
  if (target is _AgDomEl) return target.getRect();
  if (target is _AgRef) return _AgDomEl(target).getRect();
  return <String, dynamic>{
    'left': 0.0,
    'top': 0.0,
    'width': 320.0,
    'height': 186.0,
    'right': 320.0,
    'bottom': 186.0,
  };
}

num _mathMax(List<dynamic> vals) {
  if (vals.isEmpty) return 0;
  num best = _num(vals.first);
  for (var i = 1; i < vals.length; i++) {
    final v = _num(vals[i]);
    if (v > best) best = v;
  }
  return best;
}

num _mathMin(List<dynamic> vals) {
  if (vals.isEmpty) return 0;
  num best = _num(vals.first);
  for (var i = 1; i < vals.length; i++) {
    final v = _num(vals[i]);
    if (v < best) best = v;
  }
  return best;
}

double _mathHypot(List<dynamic> vals) {
  var sum = 0.0;
  for (final v in vals) {
    final n = _num(v).toDouble();
    sum += n * n;
  }
  return math.sqrt(sum);
}

dynamic _callItemCb(dynamic fn, dynamic item, int idx, List<dynamic> list) {
  if (fn is! Function) return null;
  if (fn is dynamic Function(dynamic, dynamic, dynamic)) return fn(item, idx, list);
  if (fn is dynamic Function(dynamic, dynamic)) return fn(item, idx);
  if (fn is dynamic Function(dynamic)) return fn(item);
  if (fn is dynamic Function()) return fn();
  return Function.apply(fn, <dynamic>[item]);
}

List<dynamic> _arrMap(dynamic list, dynamic fn) {
  final items = _asList(list);
  final out = <dynamic>[];
  for (var i = 0; i < items.length; i++) {
    out.add(_callItemCb(fn, items[i], i, items));
  }
  return out;
}

List<dynamic> _arrFilter(dynamic list, dynamic fn) {
  final items = _asList(list);
  final out = <dynamic>[];
  for (var i = 0; i < items.length; i++) {
    if (_bool(_callItemCb(fn, items[i], i, items))) out.add(items[i]);
  }
  return out;
}

dynamic _arrFind(dynamic list, dynamic fn) {
  final items = _asList(list);
  for (var i = 0; i < items.length; i++) {
    if (_bool(_callItemCb(fn, items[i], i, items))) return items[i];
  }
  return null;
}

int _arrFindIndex(dynamic list, dynamic fn) {
  final items = _asList(list);
  for (var i = 0; i < items.length; i++) {
    if (_bool(_callItemCb(fn, items[i], i, items))) return i;
  }
  return -1;
}

bool _arrSome(dynamic list, dynamic fn) {
  final items = _asList(list);
  for (var i = 0; i < items.length; i++) {
    if (_bool(_callItemCb(fn, items[i], i, items))) return true;
  }
  return false;
}

bool _arrEvery(dynamic list, dynamic fn) {
  final items = _asList(list);
  for (var i = 0; i < items.length; i++) {
    if (!_bool(_callItemCb(fn, items[i], i, items))) return false;
  }
  return true;
}

void _arrForEach(dynamic list, dynamic fn) {
  final items = _asList(list);
  for (var i = 0; i < items.length; i++) {
    _callItemCb(fn, items[i], i, items);
  }
}

List<dynamic> _arrFlatMap(dynamic list, dynamic fn) {
  final items = _asList(list);
  final out = <dynamic>[];
  for (var i = 0; i < items.length; i++) {
    final res = _callItemCb(fn, items[i], i, items);
    if (res is List) {
      out.addAll(res);
    } else {
      out.add(res);
    }
  }
  return out;
}

List<dynamic> _arrFlat(dynamic list) {
  final out = <dynamic>[];
  for (final item in _asList(list)) {
    if (item is List) {
      out.addAll(item);
    } else {
      out.add(item);
    }
  }
  return out;
}

dynamic _arrReduce(dynamic list, dynamic fn, dynamic initial) {
  final items = _asList(list);
  if (items.isEmpty) return identical(initial, _kUnset) ? null : initial;
  var startIdx = 0;
  dynamic acc;
  if (identical(initial, _kUnset)) {
    acc = items.first;
    startIdx = 1;
  } else {
    acc = initial;
  }
  for (var i = startIdx; i < items.length; i++) {
    if (fn is dynamic Function(dynamic, dynamic, dynamic, dynamic)) {
      acc = fn(acc, items[i], i, items);
    } else if (fn is dynamic Function(dynamic, dynamic, dynamic)) {
      acc = fn(acc, items[i], i);
    } else if (fn is dynamic Function(dynamic, dynamic)) {
      acc = fn(acc, items[i]);
    }
  }
  return acc;
}

List<dynamic> _arrSort(dynamic list, dynamic cmp) {
  final copy = List<dynamic>.from(_asList(list));
  copy.sort((dynamic a, dynamic b) {
    if (cmp is Function) {
      final res = _num(_callFn(cmp, <dynamic>[a, b]));
      return res < 0 ? -1 : (res > 0 ? 1 : 0);
    }
    return _str(a).compareTo(_str(b));
  });
  return copy;
}

List<dynamic> _arrReverse(dynamic list) => _asList(list).reversed.toList();

dynamic _slice(dynamic target, dynamic startArg, dynamic endArg) {
  final len = _len(target);
  var s = _num(startArg ?? 0).toInt();
  if (s < 0) s = math.max(0, len + s);
  if (s > len) s = len;
  var e = endArg == null ? len : _num(endArg).toInt();
  if (e < 0) e = math.max(0, len + e);
  if (e > len) e = len;
  if (e < s) e = s;
  if (target is String) return target.substring(s, e);
  return _asList(target).sublist(s, e);
}

List<dynamic> _arrConcat(dynamic base, List<dynamic> others) {
  final out = List<dynamic>.from(_asList(base));
  for (final o in others) {
    if (o is List) {
      out.addAll(o);
    } else {
      out.add(o);
    }
  }
  return out;
}

bool _includes(dynamic target, dynamic val) {
  if (target is String) return target.contains(_str(val));
  if (target is Iterable) return target.contains(val);
  return false;
}

int _indexOf(dynamic target, dynamic val) {
  if (target is String) return target.indexOf(_str(val));
  final items = _asList(target);
  return items.indexOf(val);
}

int _lastIndexOf(dynamic target, dynamic val) {
  if (target is String) return target.lastIndexOf(_str(val));
  final items = _asList(target);
  return items.lastIndexOf(val);
}

String _arrJoin(dynamic list, dynamic sep) => _asList(list).map(_str).join(_str(sep ?? ','));

int _arrPush(dynamic list, List<dynamic> items) {
  if (list is List) {
    list.addAll(items);
    return list.length;
  }
  return 0;
}

dynamic _arrPop(dynamic list) => (list is List && list.isNotEmpty) ? list.removeLast() : null;
dynamic _arrShift(dynamic list) => (list is List && list.isNotEmpty) ? list.removeAt(0) : null;

int _arrUnshift(dynamic list, List<dynamic> items) {
  if (list is List) {
    list.insertAll(0, items);
    return list.length;
  }
  return 0;
}

List<dynamic> _arrSplice(dynamic list, dynamic startArg, dynamic delArg, List<dynamic> insertItems) {
  if (list is! List) return <dynamic>[];
  var s = _num(startArg).toInt();
  if (s < 0) s = math.max(0, list.length + s);
  if (s > list.length) s = list.length;
  final delCount = identical(delArg, _kUnset)
      ? (list.length - s)
      : _num(delArg).toInt().clamp(0, list.length - s);
  final removed = list.sublist(s, s + delCount);
  list.replaceRange(s, s + delCount, insertItems);
  return removed;
}

List<dynamic> _arrFill(dynamic list, dynamic val) {
  if (list is List) {
    for (var i = 0; i < list.length; i++) {
      list[i] = val;
    }
    return list;
  }
  return <dynamic>[];
}

dynamic _arrAt(dynamic list, dynamic idxArg) {
  final len = _len(list);
  var i = _num(idxArg).toInt();
  if (i < 0) i = len + i;
  return _idx(list, i);
}

String _formatLocale(dynamic val) {
  if (val is num) {
    final parts = val.toString().split('.');
    final sign = parts[0].startsWith('-') ? '-' : '';
    final digits = sign.isEmpty ? parts[0] : parts[0].substring(1);
    final buf = StringBuffer();
    for (var i = 0; i < digits.length; i++) {
      if (i > 0 && (digits.length - i) % 3 == 0) buf.write(',');
      buf.write(digits[i]);
    }
    return parts.length > 1 ? '$sign${buf.toString()}.${parts[1]}' : '$sign${buf.toString()}';
  }
  return _str(val);
}

List<String> _strSplit(dynamic s, dynamic sep) {
  final str = _str(s);
  if (sep is _AgRegExp) return str.split(sep.re);
  if (sep is RegExp) return str.split(sep);
  return str.split(_str(sep));
}

String _strReplace(dynamic s, dynamic pat, dynamic rep, bool forceAll) {
  final str = _str(s);
  if (pat is _AgRegExp) {
    if (rep is Function) {
      return (pat.global || forceAll)
          ? str.replaceAllMapped(pat.re, (m) => _str(_callFn(rep, <dynamic>[m.group(0)])))
          : str.replaceFirstMapped(pat.re, (m) => _str(_callFn(rep, <dynamic>[m.group(0)])));
    }
    return (pat.global || forceAll)
        ? str.replaceAll(pat.re, _str(rep))
        : str.replaceFirst(pat.re, _str(rep));
  }
  final p = _str(pat);
  final r = _str(rep);
  return forceAll ? str.replaceAll(p, r) : str.replaceFirst(p, r);
}

List<String>? _strMatch(dynamic s, dynamic pat) {
  final str = _str(s);
  final re = pat is _AgRegExp ? pat.re : (pat is RegExp ? pat : RegExp(_str(pat)));
  if (pat is _AgRegExp && pat.global) {
    final all = re.allMatches(str).map((m) => m.group(0) ?? '').toList();
    return all.isEmpty ? null : all;
  }
  final m = re.firstMatch(str);
  if (m == null) return null;
  return <String>[for (var i = 0; i <= m.groupCount; i++) m.group(i) ?? ''];
}

bool _regexTest(dynamic pat, dynamic s) {
  final re = pat is _AgRegExp ? pat.re : (pat is RegExp ? pat : RegExp(_str(pat)));
  return re.hasMatch(_str(s));
}

String _substring(dynamic s, dynamic a, dynamic b) {
  final str = _str(s);
  final i1 = _num(a).toInt().clamp(0, str.length);
  final i2 = b == null ? str.length : _num(b).toInt().clamp(0, str.length);
  return i1 <= i2 ? str.substring(i1, i2) : str.substring(i2, i1);
}

String _substr(dynamic s, dynamic startArg, dynamic lenArg) {
  final str = _str(s);
  var st = _num(startArg).toInt();
  if (st < 0) st = math.max(0, str.length + st);
  if (st >= str.length) return '';
  final end = lenArg == null ? str.length : (st + _num(lenArg).toInt()).clamp(st, str.length);
  return str.substring(st, end);
}

String _charAt(dynamic s, dynamic idxArg) {
  final str = _str(s);
  final i = _num(idxArg).toInt();
  return (i >= 0 && i < str.length) ? str[i] : '';
}

int _charCodeAt(dynamic s, dynamic idxArg) {
  final str = _str(s);
  final i = _num(idxArg).toInt();
  return (i >= 0 && i < str.length) ? str.codeUnitAt(i) : 0;
}

bool _colHas(dynamic col, dynamic k) {
  if (col is Set) return col.contains(k);
  if (col is Map) return col.containsKey(k);
  return false;
}

dynamic _colAdd(dynamic col, dynamic v) {
  if (col is Set) col.add(v);
  return col;
}

bool _colDelete(dynamic col, dynamic k) {
  if (col is Set) return col.remove(k);
  if (col is Map) return col.remove(k) != null;
  return false;
}

void _colClear(dynamic col) {
  if (col is Set) col.clear();
  if (col is Map) col.clear();
}

dynamic _colGet(dynamic col, dynamic k) {
  
  if (col is Map) return identical(k, _kUnset) ? null : col[k];
  return null;
}

dynamic _colSet(dynamic col, dynamic k, dynamic v) {
  
  if (col is Map) {
    col[k] = identical(v, _kUnset) ? null : v;
  }
  return col;
}

List<dynamic> _colEntries(dynamic col) {
  if (col is Map) return col.entries.map((e) => <dynamic>[e.key, e.value]).toList();
  if (col is List) return <dynamic>[for (var i = 0; i < col.length; i++) <dynamic>[i, col[i]]];
  return <dynamic>[];
}

List<dynamic> _colKeys(dynamic col) {
  if (col is Map) return col.keys.toList();
  if (col is List) return <dynamic>[for (var i = 0; i < col.length; i++) i];
  return <dynamic>[];
}

List<dynamic> _colValues(dynamic col) {
  if (col is Map) return col.values.toList();
  if (col is Iterable) return col.toList();
  return <dynamic>[];
}

dynamic _callFn(dynamic fn, List<dynamic> args) {
  if (fn is! Function) return null;
  try {
    switch (args.length) {
      case 0:
        return (fn as dynamic)();
      case 1:
        return (fn as dynamic)(args[0]);
      case 2:
        return (fn as dynamic)(args[0], args[1]);
      case 3:
        return (fn as dynamic)(args[0], args[1], args[2]);
      case 4:
        return (fn as dynamic)(args[0], args[1], args[2], args[3]);
      case 5:
        return (fn as dynamic)(args[0], args[1], args[2], args[3], args[4]);
      default:
        return Function.apply(fn, args);
    }
  } on NoSuchMethodError {
    if (args.isNotEmpty) {
      return _callFn(fn, args.sublist(0, args.length - 1));
    }
    return null;
  }
}

dynamic _applyFn(dynamic fn, List<dynamic> args) => _callFn(fn, args);

dynamic _invokeMethod(dynamic target, String method, List<dynamic> args) {
  if (target == null) return null;
  if (target is _AgDomEl) {
    return target.invoke(method, args);
  }
  if (target is _AgRef) {
    return _AgDomEl(target).invoke(method, args);
  }
  
  if (target is Future) {
    if (method == 'then') {
      return target.then((dynamic v) => args.isNotEmpty ? _callFn(args[0], <dynamic>[v]) : v);
    }
    if (method == 'catch') {
      return target.catchError((dynamic e) => args.isNotEmpty ? _callFn(args[0], <dynamic>[e]) : null);
    }
    if (method == 'finally') {
      return target.whenComplete(() {
        if (args.isNotEmpty) _callFn(args[0], const <dynamic>[]);
      });
    }
  }
  if (target is Map && target[method] is Function) {
    return _callFn(target[method], args);
  }
  return null;
}

dynamic _callHandler(dynamic fn, [dynamic ev]) {
  if (fn is! Function) return null;
  if (fn is dynamic Function()) return fn();
  return _callFn(fn, <dynamic>[ev ?? _makePointerEvent(Offset.zero)]);
}

String _cn(List<dynamic> inputs) {
  final out = <String>[];
  void collect(dynamic x) {
    if (x == null || x is bool) return;
    if (x is String) {
      final t = x.trim();
      if (t.isNotEmpty) out.add(t);
    } else if (x is Iterable) {
      for (final sub in x) {
        collect(sub);
      }
    } else if (x is Map) {
      x.forEach((dynamic k, dynamic v) {
        if (_bool(v)) out.add(_str(k));
      });
    }
  }
  collect(inputs);
  return out.join(' ');
}

String _cnVar([
  dynamic a = _kUnset,
  dynamic b = _kUnset,
  dynamic c = _kUnset,
  dynamic d = _kUnset,
  dynamic e = _kUnset,
  dynamic f = _kUnset,
]) {
  return _cn(<dynamic>[
    if (!identical(a, _kUnset)) a,
    if (!identical(b, _kUnset)) b,
    if (!identical(c, _kUnset)) c,
    if (!identical(d, _kUnset)) d,
    if (!identical(e, _kUnset)) e,
    if (!identical(f, _kUnset)) f,
  ]);
}

double _rubberBandClamp(dynamic valArg, dynamic minArg, dynamic maxArg, dynamic dimArg, dynamic resArg) {
  final value = _num(valArg).toDouble();
  final minV = _num(minArg).toDouble();
  final maxV = _num(maxArg).toDouble();
  if (value >= minV && value <= maxV) return value;
  final d = math.max(1.0, _num(dimArg).toDouble());
  final r = _num(resArg).toDouble();
  final over = value < minV ? minV - value : value - maxV;
  final damp = (over * d * r) / (d + r * over);
  return value < minV ? minV - damp : maxV + damp;
}

Map<String, dynamic> _laggedStagger(dynamic idxArg, dynamic totArg, dynamic opts) {
  final idx = _num(idxArg).toDouble();
  final tot = _num(totArg).toDouble();
  final lagRatio = _num(_prop(opts, 'lagRatio') ?? 0.14).toDouble();
  final itemDur = _num(_prop(opts, 'itemDuration') ?? 0.28).toDouble();
  final maxDelay = _num(_prop(opts, 'maxTotalDelay') ?? 0.36).toDouble();
  if (tot <= 1) return <String, dynamic>{'delay': 0.0, 'duration': itemDur};
  final step = math.min(itemDur * lagRatio, maxDelay / math.max(1.0, tot - 1.0));
  return <String, dynamic>{'delay': idx * step, 'duration': itemDur};
}

double _staggerFrom(dynamic idxArg, dynamic totArg, dynamic opts) {
  final idx = _num(idxArg).toDouble();
  final tot = _num(totArg).toDouble();
  if (tot <= 1) return 0.0;
  final step = _num(_prop(opts, 'step') ?? 0.035).toDouble();
  return idx * step;
}

int _opticalDuration(dynamic distArg, dynamic areaArg) {
  final dist = (_num(distArg).toDouble() / 480.0).clamp(0.0, 1.0) * 140.0;
  final area = _num(areaArg).toDouble().clamp(0.0, 1.0) * 90.0;
  return (120.0 + dist + area).round().clamp(110, 340);
}

double _projectVelocity(dynamic velArg, dynamic decelArg) {
  final v = _num(velArg).toDouble();
  final d = _num(decelArg).toDouble();
  return ((v / 1000.0) * d) / math.max(0.0001, 1.0 - d);
}

double _interpolateRange(dynamic valArg, dynamic inArg, dynamic outArg) {
  final v = _num(valArg).toDouble();
  final inMin = _num(_idx(inArg, 0)).toDouble();
  final inMax = _num(_idx(inArg, 1)).toDouble();
  final outMin = _num(_idx(outArg, 0)).toDouble();
  final outMax = _num(_idx(outArg, 1)).toDouble();
  if (inMax == inMin) return outMin;
  final t = ((v - inMin) / (inMax - inMin)).clamp(0.0, 1.0);
  return outMin + (outMax - outMin) * t;
}

double _perceptualScale(dynamic pArg, dynamic fromArg, dynamic toArg) {
  final u = _num(pArg).toDouble().clamp(0.0, 1.0);
  final f = _num(fromArg).toDouble();
  final t = _num(toArg).toDouble();
  if (f <= 0 || t <= 0) return f + (t - f) * u;
  return f * math.pow(t / f, u).toDouble();
}

String _formatDuration(dynamic secondsArg) {
  final s = math.max(0, _num(secondsArg).floor());
  if (s < 60) return '${s}s';
  final m = s ~/ 60;
  final rem = s % 60;
  return '${m}m ${rem.toString().padLeft(2, '0')}s';
}

String _defaultFormatCost(dynamic amountArg) => '\$${_num(amountArg).toStringAsFixed(2)}';

Map<String, dynamic> _makePointerEvent(Offset localPos) {
  final rectMap = <String, dynamic>{
    'left': 0.0,
    'top': 0.0,
    'width': 320.0,
    'height': 186.0,
    'right': 320.0,
    'bottom': 186.0,
    'x': 0.0,
    'y': 0.0,
  };
  final target = <String, dynamic>{
    'value': '',
    'checked': false,
    'dataset': <String, dynamic>{},
    'closest': ([dynamic _]) => null,
    'querySelector': ([dynamic _]) => null,
    'querySelectorAll': ([dynamic _]) => const <dynamic>[],
    'getAttribute': ([dynamic _]) => null,
    'contains': ([dynamic _]) => true,
    'focus': ([dynamic _]) {},
    'blur': ([dynamic _]) {},
    'scrollBy': ([dynamic _, dynamic __]) {},
    'scrollTo': ([dynamic _, dynamic __]) {},
    'scrollIntoView': ([dynamic _]) {},
    'setPointerCapture': ([dynamic _]) {},
    'releasePointerCapture': ([dynamic _]) {},
    'hasPointerCapture': ([dynamic _]) => false,
    'getBoundingClientRect': () => rectMap,
  };
  return <String, dynamic>{
    'clientX': localPos.dx,
    'clientY': localPos.dy,
    'pageX': localPos.dx,
    'pageY': localPos.dy,
    'offsetX': localPos.dx,
    'offsetY': localPos.dy,
    'button': 0,
    'pointerId': 1,
    'shiftKey': HardwareKeyboard.instance.isShiftPressed,
    'metaKey': HardwareKeyboard.instance.isMetaPressed,
    'ctrlKey': HardwareKeyboard.instance.isControlPressed,
    'altKey': HardwareKeyboard.instance.isAltPressed,
    'currentTarget': target,
    'target': target,
    'preventDefault': ([dynamic _]) {},
    'stopPropagation': ([dynamic _]) {},
  };
}

String _logicalKeyName(LogicalKeyboardKey key, String? character) {
  if (key == LogicalKeyboardKey.arrowRight) return 'ArrowRight';
  if (key == LogicalKeyboardKey.arrowLeft) return 'ArrowLeft';
  if (key == LogicalKeyboardKey.arrowUp) return 'ArrowUp';
  if (key == LogicalKeyboardKey.arrowDown) return 'ArrowDown';
  if (key == LogicalKeyboardKey.home) return 'Home';
  if (key == LogicalKeyboardKey.end) return 'End';
  if (key == LogicalKeyboardKey.escape) return 'Escape';
  if (key == LogicalKeyboardKey.enter || key == LogicalKeyboardKey.numpadEnter) return 'Enter';
  if (key == LogicalKeyboardKey.space) return ' ';
  if (key == LogicalKeyboardKey.backspace) return 'Backspace';
  if (key == LogicalKeyboardKey.delete) return 'Delete';
  if (key == LogicalKeyboardKey.tab) return 'Tab';
  if (character != null && character.isNotEmpty) return character;
  return key.keyLabel;
}

Map<String, dynamic> _makeKeyEvent(KeyEvent event) {
  final ev = <String, dynamic>{
    'key': _logicalKeyName(event.logicalKey, event.character),
    'code': event.logicalKey.debugName ?? '',
    'shiftKey': HardwareKeyboard.instance.isShiftPressed,
    'metaKey': HardwareKeyboard.instance.isMetaPressed,
    'ctrlKey': HardwareKeyboard.instance.isControlPressed,
    'altKey': HardwareKeyboard.instance.isAltPressed,
    '_defaultPrevented': false,
    'stopPropagation': ([dynamic _]) {},
  };
  ev['preventDefault'] = ([dynamic _]) {
    ev['_defaultPrevented'] = true;
  };
  return ev;
}

Widget _wrapKeyFocus({
  required Widget child,
  dynamic onKeyDown,
  dynamic onKeyUp,
}) {
  return Focus(
    onKeyEvent: (FocusNode node, KeyEvent event) {
      if (event is KeyDownEvent && onKeyDown != null) {
        final ev = _makeKeyEvent(event);
        _callHandler(onKeyDown, ev);
        return ev['_defaultPrevented'] == true ? KeyEventResult.handled : KeyEventResult.ignored;
      }
      if (event is KeyUpEvent && onKeyUp != null) {
        final ev = _makeKeyEvent(event);
        _callHandler(onKeyUp, ev);
        return ev['_defaultPrevented'] == true ? KeyEventResult.handled : KeyEventResult.ignored;
      }
      return KeyEventResult.ignored;
    },
    child: child,
  );
}

Widget _wrapPointerRegion({
  required Widget child,
  required String cls,
  dynamic onClick,
  dynamic onEnter,
  dynamic onLeave,
  dynamic onMove,
  dynamic onDown,
  dynamic onUp,
  dynamic onCancel,
}) {
  final cursor = cls.contains('cursor-crosshair')
      ? SystemMouseCursors.precise
      : (cls.contains('cursor-ew-resize')
          ? SystemMouseCursors.resizeLeftRight
          : (cls.contains('cursor-pointer') || onClick != null
              ? SystemMouseCursors.click
              : MouseCursor.defer));

  return MouseRegion(
    cursor: cursor,
    onEnter: onEnter == null ? null : (PointerEnterEvent e) => _callHandler(onEnter, _makePointerEvent(e.localPosition)),
    onExit: onLeave == null ? null : (PointerExitEvent e) => _callHandler(onLeave, _makePointerEvent(e.localPosition)),
    onHover: onMove == null ? null : (PointerHoverEvent e) => _callHandler(onMove, _makePointerEvent(e.localPosition)),
    child: GestureDetector(
      behavior: HitTestBehavior.opaque,
      onTapUp: onClick == null ? null : (TapUpDetails d) => _callHandler(onClick, _makePointerEvent(d.localPosition)),
      onPanDown: onDown == null ? null : (DragDownDetails d) => _callHandler(onDown, _makePointerEvent(d.localPosition)),
      onPanUpdate: onMove == null ? null : (DragUpdateDetails d) => _callHandler(onMove, _makePointerEvent(d.localPosition)),
      onPanEnd: onUp == null ? null : (DragEndDetails _) => _callHandler(onUp, _makePointerEvent(Offset.zero)),
      onPanCancel: (onCancel ?? onUp) == null ? null : () => _callHandler(onCancel ?? onUp, _makePointerEvent(Offset.zero)),
      child: child,
    ),
  );
}

Widget _unwrapParentData(Widget w) {
  if (w is Expanded) return _unwrapParentData(w.child);
  if (w is Flexible) return _unwrapParentData(w.child);
  if (w is _AgPositioned) return _unwrapParentData(w.child);
  if (w is Positioned) return _unwrapParentData(w.child);
  return w;
}

List<Widget> _unwrapFlexChildren(List<Widget> list) {
  return <Widget>[
    for (final w in list)
      w is Expanded ? _unwrapParentData(w.child) : (w is Flexible ? _unwrapParentData(w.child) : (w is _AgPositioned ? _unwrapParentData(w.child) : (w is Positioned ? _unwrapParentData(w.child) : w))),
  ];
}

List<Widget> _unwrapPositionedChildren(List<Widget> list) {
  return <Widget>[
    for (final w in list)
      w is _AgPositioned ? w.child : (w is Positioned ? w.child : w),
  ];
}

List<Widget> _unwrapForStack(List<Widget> list) {
  return <Widget>[
    for (final w in list)
      w is Expanded ? w.child : (w is Flexible ? w.child : w),
  ];
}

Widget _toWidget(dynamic v) {
  if (v == null || v is bool) return const SizedBox.shrink();
  if (v is Widget) return _unwrapParentData(v);
  if (v is Iterable) {
    final kids = _unwrapFlexChildren(_buildChildren(v.toList()));
    if (kids.isEmpty) return const SizedBox.shrink();
    if (kids.length == 1) return kids.first;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      mainAxisSize: MainAxisSize.min,
      children: kids,
    );
  }
  return Text(_str(v));
}

List<Widget> _buildChildren(List<dynamic> raw) {
  final out = <Widget>[];
  void collect(dynamic item) {
    if (item == null || item is bool) return;
    if (item is Widget) {
      out.add(item);
    } else if (item is Iterable) {
      for (final sub in item) {
        collect(sub);
      }
    } else {
      final s = _str(item);
      if (s.isNotEmpty) out.add(Text(s));
    }
  }
  for (final item in raw) {
    collect(item);
  }
  return out;
}

List<Widget> _expandTableCells(List<Widget> cells) {
  return <Widget>[
    for (final c in cells)
      c is Expanded || c is Flexible ? c : Expanded(child: c),
  ];
}

Widget _renderDynamicTag(dynamic tagVal, String cls, Map<String, dynamic> props) {
  if (tagVal is String && tagVal.startsWith('__lucide__:')) {
    return _AgLucideIcon(
      name: tagVal.substring(11),
      cls: cls,
      sizeProp: props['size'],
      colorProp: props['color'] ?? props['stroke'],
      strokeWidthProp: props['strokeWidth'],
    );
  }
  if (tagVal is Function) {
    return _toWidget(_callFn(tagVal, <dynamic>[props]));
  }
  if (tagVal is Widget) return tagVal;
  return const SizedBox.shrink();
}

const Map<String, int> _kTwPalette = <String, int>{
  'white': 0xFFFFFFFF,
  'black': 0xFF000000,
  'transparent': 0x00000000,
  'zinc-50': 0xFFFAFAFA,
  'zinc-100': 0xFFF4F4F5,
  'zinc-200': 0xFFE4E4E7,
  'zinc-300': 0xFFD4D4D8,
  'zinc-400': 0xFFA1A1AA,
  'zinc-500': 0xFF71717A,
  'zinc-600': 0xFF52525B,
  'zinc-700': 0xFF3F3F46,
  'zinc-800': 0xFF27272A,
  'zinc-900': 0xFF18181B,
  'zinc-950': 0xFF09090B,
  'slate-50': 0xFFF8FAFC,
  'slate-100': 0xFFF1F5F9,
  'slate-200': 0xFFE2E8F0,
  'slate-300': 0xFFCBD5E1,
  'slate-400': 0xFF94A3B8,
  'slate-500': 0xFF64748B,
  'slate-600': 0xFF475569,
  'slate-700': 0xFF334155,
  'slate-800': 0xFF1E293B,
  'slate-900': 0xFF0F172A,
  'neutral-100': 0xFFF5F5F5,
  'neutral-200': 0xFFE5E5E5,
  'neutral-500': 0xFF737373,
  'neutral-800': 0xFF262626,
  'neutral-900': 0xFF171717,
  'gray-100': 0xFFF3F4F6,
  'gray-200': 0xFFE5E7EB,
  'gray-400': 0xFF9CA3AF,
  'gray-500': 0xFF6B7280,
  'gray-700': 0xFF374151,
  'gray-900': 0xFF111827,
  'sky-50': 0xFFF0F9FF,
  'sky-100': 0xFFE0F2FE,
  'sky-200': 0xFFBAE6FD,
  'sky-300': 0xFF7DD3FC,
  'sky-400': 0xFF38BDF8,
  'sky-500': 0xFF0EA5E9,
  'sky-600': 0xFF0284C7,
  'sky-700': 0xFF0369A1,
  'sky-800': 0xFF075985,
  'blue-50': 0xFFEFF6FF,
  'blue-100': 0xFFDBEAFE,
  'blue-400': 0xFF60A5FA,
  'blue-500': 0xFF3B82F6,
  'blue-600': 0xFF2563EB,
  'blue-700': 0xFF1D4ED8,
  'indigo-50': 0xFFEEF2FF,
  'indigo-100': 0xFFE0E7FF,
  'indigo-400': 0xFF818CF8,
  'indigo-500': 0xFF6366F1,
  'indigo-600': 0xFF4F46E5,
  'indigo-700': 0xFF4338CA,
  'violet-50': 0xFFF5F3FF,
  'violet-100': 0xFFEDE9FE,
  'violet-400': 0xFFA78BFA,
  'violet-500': 0xFF8B5CF6,
  'violet-600': 0xFF7C3AED,
  'violet-700': 0xFF6D28D9,
  'purple-500': 0xFFA855F7,
  'purple-600': 0xFF9333EA,
  'purple-700': 0xFF7E22CE,
  'fuchsia-500': 0xFFD946EF,
  'fuchsia-600': 0xFFC026D3,
  'pink-500': 0xFFEC4899,
  'pink-600': 0xFFDB2777,
  'rose-50': 0xFFFFF1F2,
  'rose-100': 0xFFFFE4E6,
  'rose-300': 0xFFFDA4AF,
  'rose-400': 0xFFFB7185,
  'rose-500': 0xFFF43F5E,
  'rose-600': 0xFFE11D48,
  'rose-700': 0xFFBE123C,
  'rose-800': 0xFF9F1239,
  'red-50': 0xFFFEF2F2,
  'red-100': 0xFFFEE2E2,
  'red-500': 0xFFEF4444,
  'red-600': 0xFFDC2626,
  'red-700': 0xFFB91C1C,
  'emerald-50': 0xFFECFDF5,
  'emerald-100': 0xFFD1FAE5,
  'emerald-300': 0xFF6EE7B7,
  'emerald-400': 0xFF34D399,
  'emerald-500': 0xFF10B981,
  'emerald-600': 0xFF059669,
  'emerald-700': 0xFF047857,
  'emerald-800': 0xFF065F46,
  'green-50': 0xFFF0FDF4,
  'green-500': 0xFF22C55E,
  'green-600': 0xFF16A34A,
  'green-700': 0xFF15803D,
  'teal-500': 0xFF14B8A6,
  'teal-600': 0xFF0D9488,
  'teal-700': 0xFF0F766E,
  'cyan-500': 0xFF06B6D4,
  'cyan-600': 0xFF0891B2,
  'cyan-700': 0xFF0E7490,
  'amber-50': 0xFFFFFBEB,
  'amber-100': 0xFFFEF3C7,
  'amber-200': 0xFFFDE68A,
  'amber-300': 0xFFFCD34D,
  'amber-400': 0xFFFBBF24,
  'amber-500': 0xFFF59E0B,
  'amber-600': 0xFFD97706,
  'amber-700': 0xFFB45309,
  'amber-800': 0xFF92400E,
  'orange-50': 0xFFFFF7ED,
  'orange-500': 0xFFF97316,
  'orange-600': 0xFFEA580C,
  'orange-700': 0xFFC2410C,
  'yellow-500': 0xFFEAB308,
};

const Map<String, Color> _kCssVars = <String, Color>{
  '--canvas': Color(0xFFF8F9FB),
  '--stage': Color(0xFFF3F4F7),
  '--surface': Color(0xFFFFFFFF),
  '--surface-elevated': Color(0xFFFFFFFF),
  '--surface-subtle': Color(0x070F172A),
  '--surface-muted': Color(0x0D0F172A),
  '--surface-hover': Color(0x0B0F172A),
  '--chart-tile': Color(0x0A0F172A),
  '--fg': Color(0xE30F172A),
  '--fg-strong': Color(0xFF0C1220),
  '--fg-muted': Color(0x9E0F172A),
  '--fg-subtle': Color(0x7D0F172A),
  '--hairline': Color(0x130F172A),
  '--hairline-strong': Color(0x240F172A),
  '--accent-sky': Color(0xFF0190FE),
  '--accent-emerald': Color(0xFF1E9E68),
  '--accent-amber': Color(0xFFD97706),
  '--accent-rose': Color(0xFFE5484D),
  '--accent-violet': Color(0xFF6B5BC6),
  '--chart-blue': Color(0xFF0190FE),
  '--chart-emerald': Color(0xFF1E9E68),
  '--chart-amber': Color(0xFFD97706),
  '--chart-rose': Color(0xFFE5484D),
  '--chart-violet': Color(0xFF5E3EE0),
  '--chart-magenta': Color(0xFFDD0674),
  '--chart-slate-line': Color(0xFF475569),
  '--chart-grid': Color(0x110F172A),
  '--chart-axis-zero': Color(0x240F172A),
};

Color? _parseCssColor(dynamic raw, [Color? currentColor]) {
  if (raw == null) return null;
  if (raw is Color) return raw;
  var s = _str(raw).trim();
  if (s.isEmpty || s == 'none') return null;
  if (s == 'transparent') return Colors.transparent;
  if (s == 'currentColor') return currentColor ?? AgentUiTokens.fg;
  if (s == 'white') return Colors.white;
  if (s == 'black') return Colors.black;

  if (s.startsWith('var(') && s.endsWith(')')) {
    final varName = s.substring(4, s.length - 1).split(',').first.trim();
    return _kCssVars[varName] ?? AgentUiTokens.fg;
  }
  if (s.startsWith('#')) {
    final hex = s.substring(1);
    if (hex.length == 3) {
      final full = hex.split('').map((c) => '$c$c').join();
      final val = int.tryParse('FF$full', radix: 16);
      return val != null ? Color(val) : null;
    }
    if (hex.length == 6) {
      final val = int.tryParse('FF$hex', radix: 16);
      return val != null ? Color(val) : null;
    }
    if (hex.length == 8) {
      final rgb = hex.substring(0, 6);
      final a = hex.substring(6, 8);
      final val = int.tryParse('$a$rgb', radix: 16);
      return val != null ? Color(val) : null;
    }
  }
  final rgba = RegExp(r'^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,/\s]+([\d.]+))?\s*\)$').firstMatch(s);
  if (rgba != null) {
    final r = (double.tryParse(rgba.group(1)!) ?? 0).round().clamp(0, 255);
    final g = (double.tryParse(rgba.group(2)!) ?? 0).round().clamp(0, 255);
    final b = (double.tryParse(rgba.group(3)!) ?? 0).round().clamp(0, 255);
    final a = rgba.group(4) != null ? (double.tryParse(rgba.group(4)!) ?? 1.0).clamp(0.0, 1.0) : 1.0;
    return Color.fromRGBO(r, g, b, a);
  }
  return null;
}

Color? _resolveTwColorToken(String raw) {
  if (raw.isEmpty) return null;
  double? alphaOverride;
  var base = raw;
  final slash = raw.lastIndexOf('/');
  if (slash > 0 && !raw.substring(slash).contains(')')) {
    var aPart = raw.substring(slash + 1);
    if (aPart.startsWith('[') && aPart.endsWith(']')) {
      aPart = aPart.substring(1, aPart.length - 1);
      final d = double.tryParse(aPart);
      if (d != null) alphaOverride = d <= 1.0 ? d : (d / 100.0);
    } else {
      final pct = double.tryParse(aPart);
      if (pct != null) alphaOverride = (pct / 100.0).clamp(0.0, 1.0);
    }
    base = raw.substring(0, slash);
  }
  Color? c;
  if (base.startsWith('[') && base.endsWith(']')) {
    c = _parseCssColor(base.substring(1, base.length - 1));
  } else if (_kTwPalette.containsKey(base)) {
    c = Color(_kTwPalette[base]!);
  }
  if (c != null && alphaOverride != null) {
    return c.withAlpha((alphaOverride.clamp(0.0, 1.0) * 255).round());
  }
  return c;
}

dynamic _parseTwSpacing(String raw) {
  if (raw == 'px') return 1.0;
  if (raw == 'full') return '100%';
  if (raw == '1/2') return '50%';
  if (raw == '1/3') return '33.333%';
  if (raw == '2/3') return '66.667%';
  if (raw == '1/4') return '25%';
  if (raw == '3/4') return '75%';
  if (raw == 'auto') return null;
  if (raw.startsWith('[') && raw.endsWith(']')) {
    final inner = raw.substring(1, raw.length - 1);
    if (inner.endsWith('px')) return double.tryParse(inner.substring(0, inner.length - 2));
    if (inner.endsWith('rem')) {
      final rem = double.tryParse(inner.substring(0, inner.length - 3));
      return rem != null ? rem * 16.0 : null;
    }
    if (inner.endsWith('%')) return inner;
    return double.tryParse(inner);
  }
  final n = double.tryParse(raw);
  return n != null ? n * 4.0 : null;
}

class _AgTwResolved {
  bool hidden = false;
  bool pointerEventsNone = false;
  bool overflowHidden = false;
  bool overflowXScroll = false;
  bool overflowYScroll = false;
  bool isMonoNum = false;
  bool isMonoCode = false;
  bool uppercase = false;
  bool italic = false;
  bool lineThrough = false;
  bool underline = false;
  bool truncate = false;
  bool hairlineShadow = false;
  int colSpan = 1;
  String? alignItems;
  String? justifyContent;
  double gap = 0;
  double? gapX;
  double? gapY;
  double spaceY = 0;
  double spaceX = 0;
  bool divideY = false;
  bool flexWrap = false;
  dynamic width;
  dynamic height;
  double? minWidth;
  double? maxWidth;
  double? minHeight;
  double? maxHeight;
  double padT = 0, padR = 0, padB = 0, padL = 0;
  bool hasPad = false;
  double marT = 0, marR = 0, marB = 0, marL = 0;
  bool hasMar = false;
  double? radius;
  double borderW = 0, borderTW = 0, borderBW = 0, borderLW = 0;
  Color? borderColor;
  Color? bgColor;
  Color? gradFrom;
  Color? gradVia;
  Color? gradTo;
  Gradient? cssGradient;
  Alignment gradBegin = Alignment.centerLeft;
  Alignment gradEnd = Alignment.centerRight;
  Color? textColor;
  double? fontSize;
  FontWeight? fontWeight;
  double? letterSpacing;
  double? lineHeight;
  TextAlign? textAlign;
  double opacity = 1.0;
  double backdropBlur = 0.0;
  String? maskCss;
  String? clipPathCss;
  double tx = 0.0, ty = 0.0;
  double sx = 1.0, sy = 1.0;
  double rotX = 0.0, rotY = 0.0, rotZ = 0.0;
  bool negHalfX = false;
  bool negHalfY = false;
  bool negFullX = false;
  dynamic posLeft, posRight, posTop, posBottom;

  static _AgTwResolved resolve(String cls, dynamic inlineStyle, dynamic animateProps) {
    final r = _AgTwResolved();
    if (cls.isNotEmpty) {
      for (final rawTok in cls.split(RegExp(r'\s+'))) {
        if (rawTok.isEmpty) continue;
        if (rawTok.startsWith('dark:') || rawTok.startsWith('hover:') || rawTok.startsWith('focus') ||
            rawTok.startsWith('active:') || rawTok.startsWith('group') || rawTok.startsWith('disabled:')) {
          continue;
        }
        final t = (rawTok.startsWith('sm:') || rawTok.startsWith('md:') || rawTok.startsWith('lg:'))
            ? rawTok.substring(3)
            : rawTok;

        if (t == 'hidden') { r.hidden = true; continue; }
        if (t == 'pointer-events-none') { r.pointerEventsNone = true; continue; }
        if (t == 'overflow-hidden') { r.overflowHidden = true; continue; }
        if (t == 'overflow-x-auto' || t == 'overflow-x-scroll') { r.overflowXScroll = true; continue; }
        if (t == 'overflow-y-auto' || t == 'overflow-y-scroll' || t == 'overflow-auto') { r.overflowYScroll = true; continue; }
        if (t == 'font-mono-num' || t == 'tabular-nums') { r.isMonoNum = true; continue; }
        if (t == 'font-mono-code') { r.isMonoCode = true; continue; }
        if (t == 'uppercase') { r.uppercase = true; continue; }
        if (t == 'italic') { r.italic = true; continue; }
        if (t == 'line-through') { r.lineThrough = true; continue; }
        if (t == 'underline') { r.underline = true; continue; }
        if (t == 'truncate') { r.truncate = true; continue; }
        if (t == 'flex-wrap') { r.flexWrap = true; continue; }
        if (t == 'divide-y') { r.divideY = true; continue; }
        if (t == 'place-items-center') { r.alignItems = 'center'; r.justifyContent = 'center'; continue; }
        if (t == 'col-span-full') { r.colSpan = 99; continue; }
        if (t.startsWith('col-span-')) { r.colSpan = int.tryParse(t.substring(9)) ?? 1; continue; }

        if (t == 'items-center') { r.alignItems = 'center'; continue; }
        if (t == 'items-start') { r.alignItems = 'start'; continue; }
        if (t == 'items-end') { r.alignItems = 'end'; continue; }
        if (t == 'items-baseline') { r.alignItems = 'baseline'; continue; }
        if (t == 'items-stretch') { r.alignItems = 'stretch'; continue; }
        if (t == 'justify-between') { r.justifyContent = 'between'; continue; }
        if (t == 'justify-center') { r.justifyContent = 'center'; continue; }
        if (t == 'justify-end') { r.justifyContent = 'end'; continue; }
        if (t == 'justify-start') { r.justifyContent = 'start'; continue; }
        if (t == 'justify-around') { r.justifyContent = 'around'; continue; }

        if (t.startsWith('gap-x-')) { final v = _parseTwSpacing(t.substring(6)); if (v is double) r.gapX = v; continue; }
        if (t.startsWith('gap-y-')) { final v = _parseTwSpacing(t.substring(6)); if (v is double) r.gapY = v; continue; }
        if (t.startsWith('gap-')) { final v = _parseTwSpacing(t.substring(4)); if (v is double) r.gap = v; continue; }
        if (t.startsWith('space-y-')) { final v = _parseTwSpacing(t.substring(8)); if (v is double) r.spaceY = v; continue; }
        if (t.startsWith('space-x-')) { final v = _parseTwSpacing(t.substring(8)); if (v is double) r.spaceX = v; continue; }

        if (t.startsWith('inset-x-')) { final v = _parseTwSpacing(t.substring(8)); r.posLeft = v; r.posRight = v; continue; }
        if (t.startsWith('inset-y-')) { final v = _parseTwSpacing(t.substring(8)); r.posTop = v; r.posBottom = v; continue; }
        if (t.startsWith('inset-')) { final v = _parseTwSpacing(t.substring(6)); r.posLeft = v; r.posRight = v; r.posTop = v; r.posBottom = v; continue; }
        if (t.startsWith('top-')) { r.posTop = _parseTwSpacing(t.substring(4)); continue; }
        if (t.startsWith('right-')) { r.posRight = _parseTwSpacing(t.substring(6)); continue; }
        if (t.startsWith('bottom-')) { r.posBottom = _parseTwSpacing(t.substring(7)); continue; }
        if (t.startsWith('left-')) { r.posLeft = _parseTwSpacing(t.substring(5)); continue; }
        if (t == '-top-1' || t == '-top-1.5' || t == '-top-2') { r.posTop = -(double.tryParse(t.substring(5)) ?? 1) * 4.0; continue; }
        if (t == '-right-1' || t == '-right-1.5' || t == '-right-2') { r.posRight = -(double.tryParse(t.substring(7)) ?? 1) * 4.0; continue; }

        if (t == '-translate-x-1/2') { r.negHalfX = true; continue; }
        if (t == '-translate-y-1/2') { r.negHalfY = true; continue; }
        if (t == '-rotate-90') { r.rotZ = -90.0; continue; }
        if (t == 'rotate-90') { r.rotZ = 90.0; continue; }
        if (t == 'rotate-180') { r.rotZ = 180.0; continue; }
        if (t == 'rotate-45') { r.rotZ = 45.0; continue; }
        if (t.startsWith('scale-[')) { final sc = double.tryParse(t.substring(7, t.length - 1)); if (sc != null) { r.sx = sc; r.sy = sc; } continue; }
        if (t.startsWith('scale-')) { final sc = double.tryParse(t.substring(6)); if (sc != null) { r.sx = sc / 100.0; r.sy = sc / 100.0; } continue; }

        if (t.startsWith('w-')) { r.width = _parseTwSpacing(t.substring(2)); continue; }
        if (t.startsWith('h-')) { r.height = _parseTwSpacing(t.substring(2)); continue; }
        if (t.startsWith('min-w-')) { final v = _parseTwSpacing(t.substring(6)); if (v is double) r.minWidth = v; continue; }
        if (t.startsWith('max-w-')) { final v = _parseTwSpacing(t.substring(6)); if (v is double) r.maxWidth = v; continue; }
        if (t.startsWith('min-h-')) { final v = _parseTwSpacing(t.substring(6)); if (v is double) r.minHeight = v; continue; }
        if (t.startsWith('max-h-')) { final v = _parseTwSpacing(t.substring(6)); if (v is double) r.maxHeight = v; continue; }

        if (t.startsWith('px-')) { final v = _parseTwSpacing(t.substring(3)); if (v is double) { r.padL = v; r.padR = v; r.hasPad = true; } continue; }
        if (t.startsWith('py-')) { final v = _parseTwSpacing(t.substring(3)); if (v is double) { r.padT = v; r.padB = v; r.hasPad = true; } continue; }
        if (t.startsWith('pt-')) { final v = _parseTwSpacing(t.substring(3)); if (v is double) { r.padT = v; r.hasPad = true; } continue; }
        if (t.startsWith('pr-')) { final v = _parseTwSpacing(t.substring(3)); if (v is double) { r.padR = v; r.hasPad = true; } continue; }
        if (t.startsWith('pb-')) { final v = _parseTwSpacing(t.substring(3)); if (v is double) { r.padB = v; r.hasPad = true; } continue; }
        if (t.startsWith('pl-')) { final v = _parseTwSpacing(t.substring(3)); if (v is double) { r.padL = v; r.hasPad = true; } continue; }
        if (t.startsWith('p-')) { final v = _parseTwSpacing(t.substring(2)); if (v is double) { r.padT = v; r.padR = v; r.padB = v; r.padL = v; r.hasPad = true; } continue; }

        if (t.startsWith('mx-')) { final v = _parseTwSpacing(t.substring(3)); if (v is double) { r.marL = v; r.marR = v; r.hasMar = true; } continue; }
        if (t.startsWith('my-')) { final v = _parseTwSpacing(t.substring(3)); if (v is double) { r.marT = v; r.marB = v; r.hasMar = true; } continue; }
        if (t.startsWith('mt-')) { final v = _parseTwSpacing(t.substring(3)); if (v is double) { r.marT = v; r.hasMar = true; } continue; }
        if (t.startsWith('mr-')) { final v = _parseTwSpacing(t.substring(3)); if (v is double) { r.marR = v; r.hasMar = true; } continue; }
        if (t.startsWith('mb-')) { final v = _parseTwSpacing(t.substring(3)); if (v is double) { r.marB = v; r.hasMar = true; } continue; }
        if (t.startsWith('ml-')) { final v = _parseTwSpacing(t.substring(3)); if (v is double) { r.marL = v; r.hasMar = true; } continue; }
        if (t.startsWith('m-')) { final v = _parseTwSpacing(t.substring(2)); if (v is double) { r.marT = v; r.marR = v; r.marB = v; r.marL = v; r.hasMar = true; } continue; }

        if (t == 'rounded') { r.radius = 4.0; continue; }
        if (t == 'rounded-sm') { r.radius = 3.0; continue; }
        if (t == 'rounded-md') { r.radius = 6.0; continue; }
        if (t == 'rounded-lg') { r.radius = 8.0; continue; }
        if (t == 'rounded-xl') { r.radius = 12.0; continue; }
        if (t == 'rounded-2xl') { r.radius = 16.0; continue; }
        if (t == 'rounded-full') { r.radius = 999.0; continue; }
        if (t.startsWith('rounded-')) { final v = _parseTwSpacing(t.substring(8)); if (v is double) r.radius = v; continue; }

        if (t == 'border') { r.borderW = 1.0; continue; }
        if (t == 'border-[0.5px]') { r.borderW = 0.5; continue; }
        if (t == 'border-2') { r.borderW = 2.0; continue; }
        if (t == 'border-t' || t == 'border-t-[0.5px]') { r.borderTW = t.contains('0.5') ? 0.5 : 1.0; continue; }
        if (t == 'border-b' || t == 'border-b-[0.5px]') { r.borderBW = t.contains('0.5') ? 0.5 : 1.0; continue; }
        if (t == 'border-l' || t == 'border-l-2') { r.borderLW = t.endsWith('2') ? 2.0 : 1.0; continue; }
        if (t == 'surface-hairline-row') { r.borderTW = 0.5; r.borderColor = AgentUiTokens.hairline; continue; }
        if (t.startsWith('border-')) {
          final c = _resolveTwColorToken(t.substring(7));
          if (c != null) {
            r.borderColor = c;
            if (r.borderW == 0 && r.borderTW == 0 && r.borderBW == 0 && r.borderLW == 0) r.borderW = 1.0;
            continue;
          }
        }

        if (t == 'bg-gradient-to-r') { r.gradBegin = Alignment.centerLeft; r.gradEnd = Alignment.centerRight; continue; }
        if (t == 'bg-gradient-to-l') { r.gradBegin = Alignment.centerRight; r.gradEnd = Alignment.centerLeft; continue; }
        if (t == 'bg-gradient-to-b') { r.gradBegin = Alignment.topCenter; r.gradEnd = Alignment.bottomCenter; continue; }
        if (t == 'bg-gradient-to-t') { r.gradBegin = Alignment.bottomCenter; r.gradEnd = Alignment.topCenter; continue; }
        if (t == 'bg-gradient-to-br') { r.gradBegin = Alignment.topLeft; r.gradEnd = Alignment.bottomRight; continue; }
        if (t == 'bg-gradient-to-bl') { r.gradBegin = Alignment.topRight; r.gradEnd = Alignment.bottomLeft; continue; }
        if (t.startsWith('from-')) { final c = _resolveTwColorToken(t.substring(5)); if (c != null) r.gradFrom = c; continue; }
        if (t.startsWith('via-')) { final c = _resolveTwColorToken(t.substring(4)); if (c != null) r.gradVia = c; continue; }
        if (t.startsWith('to-')) { final c = _resolveTwColorToken(t.substring(3)); if (c != null) r.gradTo = c; continue; }
        if (t == 'chart-tooltip-popover') {
          r.bgColor = AgentUiTokens.surface;
          r.radius = 10.0;
          r.borderW = 0.5;
          r.borderColor = AgentUiTokens.hairlineStrong;
          r.hairlineShadow = true;
          continue;
        }
        if (t.startsWith('bg-')) {
          final c = _resolveTwColorToken(t.substring(3));
          if (c != null) { r.bgColor = c; continue; }
        }

        if (t == 'text-xs') { r.fontSize = 12.0; continue; }
        if (t == 'text-sm') { r.fontSize = 14.0; continue; }
        if (t == 'text-base') { r.fontSize = 16.0; continue; }
        if (t == 'text-lg') { r.fontSize = 18.0; continue; }
        if (t == 'text-xl') { r.fontSize = 20.0; continue; }
        if (t == 'text-2xl') { r.fontSize = 24.0; continue; }
        if (t == 'text-left') { r.textAlign = TextAlign.left; continue; }
        if (t == 'text-center') { r.textAlign = TextAlign.center; continue; }
        if (t == 'text-right') { r.textAlign = TextAlign.right; continue; }
        if (t.startsWith('text-[') && t.endsWith(']')) {
          final inner = t.substring(6, t.length - 1);
          if (inner.endsWith('px')) {
            r.fontSize = double.tryParse(inner.substring(0, inner.length - 2));
            continue;
          }
        }
        if (t.startsWith('text-')) {
          final c = _resolveTwColorToken(t.substring(5));
          if (c != null) { r.textColor = c; continue; }
        }

        if (t == 'font-normal') { r.fontWeight = FontWeight.w400; continue; }
        if (t == 'font-medium') { r.fontWeight = FontWeight.w500; continue; }
        if (t == 'font-semibold') { r.fontWeight = FontWeight.w600; continue; }
        if (t == 'font-bold') { r.fontWeight = FontWeight.w700; continue; }
        if (t == 'tracking-tight') { r.letterSpacing = -0.2; continue; }
        if (t == 'tracking-wider') { r.letterSpacing = 0.6; continue; }
        if (t == 'tracking-widest') { r.letterSpacing = 1.0; continue; }
        if (t == 'leading-none') { r.lineHeight = 1.05; continue; }
        if (t == 'leading-tight' || t == 'leading-snug') { r.lineHeight = 1.28; continue; }
        if (t == 'leading-relaxed') { r.lineHeight = 1.55; continue; }

        if (t == 'backdrop-blur-sm') { r.backdropBlur = 4.0; continue; }
        if (t == 'backdrop-blur' || t == 'backdrop-blur-md') { r.backdropBlur = 8.0; continue; }
        if (t == 'backdrop-blur-lg') { r.backdropBlur = 14.0; continue; }
        if (t.startsWith('backdrop-blur-[') && t.endsWith('px]')) {
          r.backdropBlur = double.tryParse(t.substring(15, t.length - 3)) ?? 6.0;
          continue;
        }

        if (t.startsWith('opacity-')) {
          final op = double.tryParse(t.substring(8));
          if (op != null) r.opacity = (op / 100.0).clamp(0.0, 1.0);
          continue;
        }
        if (t.startsWith('shadow')) {
          r.hairlineShadow = true;
        }
      }
    }

    void applyMap(dynamic rawMap) {
      if (rawMap is! Map) return;
      rawMap.forEach((dynamic rawK, dynamic rawV) {
        if (rawV == null) return;
        final k = _str(rawK);
        final v = rawV is List && rawV.isNotEmpty ? rawV.last : rawV;
        switch (k) {
          case 'backgroundColor':
          case 'background':
          case 'backgroundImage':
            final s = _str(v).trim();
            if (s.contains('gradient(')) {
              if (rawMap['backgroundSize'] == null) {
                final g = _parseCssGradient(s);
                if (g != null) r.cssGradient = g;
              }
            } else if (k != 'backgroundImage') {
              final c = _parseCssColor(v);
              if (c != null) r.bgColor = c;
            }
            break;
          case 'color':
            final c = _parseCssColor(v);
            if (c != null) r.textColor = c;
            break;
          case 'borderColor':
            final c = _parseCssColor(v);
            if (c != null) {
              r.borderColor = c;
              if (r.borderW == 0 && r.borderTW == 0 && r.borderBW == 0 && r.borderLW == 0) r.borderW = 1.0;
            }
            break;
          case 'borderRadius':
            r.radius = _parsePxOrNum(v) ?? r.radius;
            break;
          case 'width':
            r.width = _parseDimSpec(v);
            break;
          case 'height':
            r.height = _parseDimSpec(v);
            break;
          case 'minWidth':
            r.minWidth = _parsePxOrNum(v);
            break;
          case 'maxWidth':
            r.maxWidth = _parsePxOrNum(v);
            break;
          case 'minHeight':
            r.minHeight = _parsePxOrNum(v);
            break;
          case 'maxHeight':
            r.maxHeight = _parsePxOrNum(v);
            break;
          case 'left':
            r.posLeft = _parseDimSpec(v);
            break;
          case 'right':
            r.posRight = _parseDimSpec(v);
            break;
          case 'top':
            r.posTop = _parseDimSpec(v);
            break;
          case 'bottom':
            r.posBottom = _parseDimSpec(v);
            break;
          case 'opacity':
            r.opacity = _num(v).toDouble().clamp(0.0, 1.0);
            break;
          case 'x':
            r.tx = _num(v).toDouble();
            break;
          case 'y':
            r.ty = _num(v).toDouble();
            break;
          case 'scale':
            final sc = _num(v).toDouble();
            r.sx = sc;
            r.sy = sc;
            break;
          case 'scaleX':
            r.sx = _num(v).toDouble();
            break;
          case 'scaleY':
            r.sy = _num(v).toDouble();
            break;
          case 'rotate':
          case 'rotateZ':
            r.rotZ = _parseAngleDeg(v);
            break;
          case 'rotateX':
            r.rotX = _parseAngleDeg(v);
            break;
          case 'rotateY':
            r.rotY = _parseAngleDeg(v);
            break;
          case 'transform':
            _applyCssTransformString(_str(v), r);
            break;
          case 'maskImage':
          case 'WebkitMaskImage':
            r.maskCss = _str(v);
            break;
          case 'backdropFilter':
          case 'WebkitBackdropFilter':
            final m = RegExp(r'blur\(([\d.]+)px\)').firstMatch(_str(v));
            if (m != null) r.backdropBlur = double.tryParse(m.group(1)!) ?? 6.0;
            break;
          case 'clipPath':
          case 'WebkitClipPath':
            r.clipPathCss = _str(v);
            break;
        }
      });
    }

    applyMap(inlineStyle);
    applyMap(animateProps);
    return r;
  }
}

Gradient? _parseCssGradient(String raw) {
  final s = raw.trim();
  final colorMatches = RegExp(
    r'rgba?\([^)]+\)|var\(--[A-Za-z0-9_-]+\)|#[0-9a-fA-F]{3,8}\b|\b(?:transparent|white|black)\b',
  ).allMatches(s);
  final colors = <Color>[];
  for (final m in colorMatches) {
    final c = _parseCssColor(m.group(0));
    if (c != null) colors.add(c);
  }
  if (colors.length < 2) return null;

  if (s.startsWith('linear-gradient(')) {
    Alignment begin = Alignment.topCenter;
    Alignment end = Alignment.bottomCenter;
    if (s.contains('to right') || s.contains('90deg')) {
      begin = Alignment.centerLeft;
      end = Alignment.centerRight;
    } else if (s.contains('to left') || s.contains('270deg') || s.contains('-90deg')) {
      begin = Alignment.centerRight;
      end = Alignment.centerLeft;
    } else if (s.contains('to top') || s.contains('0deg')) {
      begin = Alignment.bottomCenter;
      end = Alignment.topCenter;
    } else if (s.contains('to bottom right') || s.contains('135deg')) {
      begin = Alignment.topLeft;
      end = Alignment.bottomRight;
    }
    return LinearGradient(begin: begin, end: end, colors: colors);
  }

  if (s.startsWith('radial-gradient(')) {
    final pxR = RegExp(r'([-+]?(?:\d+\.?\d*|\.\d+))px').firstMatch(s);
    if (pxR != null && (double.tryParse(pxR.group(1)!) ?? 10.0) <= 3.0) {
      return null;
    }
    Alignment center = Alignment.center;
    final atM = RegExp(r'at\s+([-+]?(?:\d+\.?\d*|\.\d+))%\s+([-+]?(?:\d+\.?\d*|\.\d+))%').firstMatch(s);
    if (atM != null) {
      final px = (double.tryParse(atM.group(1)!) ?? 50.0).clamp(0.0, 100.0);
      final py = (double.tryParse(atM.group(2)!) ?? 50.0).clamp(0.0, 100.0);
      center = Alignment((px / 50.0) - 1.0, (py / 50.0) - 1.0);
    }
    return RadialGradient(center: center, radius: 0.85, colors: colors);
  }
  return null;
}

double? _parsePxOrNum(dynamic v) {
  if (v is num) return v.toDouble();
  final s = _str(v).trim();
  if (s.endsWith('px')) return double.tryParse(s.substring(0, s.length - 2));
  return double.tryParse(s);
}

dynamic _parseDimSpec(dynamic v) {
  if (v is num) return v.toDouble();
  final s = _str(v).trim();
  if (s.endsWith('px')) return double.tryParse(s.substring(0, s.length - 2)) ?? 0.0;
  return s;
}

double _parseAngleDeg(dynamic v) {
  if (v is num) return v.toDouble();
  final s = _str(v).trim();
  if (s.endsWith('deg')) return double.tryParse(s.substring(0, s.length - 3)) ?? 0.0;
  if (s.endsWith('rad')) return (double.tryParse(s.substring(0, s.length - 3)) ?? 0.0) * 180.0 / math.pi;
  return double.tryParse(s) ?? 0.0;
}

void _applyCssTransformString(String tf, _AgTwResolved r) {
  if (tf.contains('translateX(-100%)')) r.negFullX = true;
  if (tf.contains('translateX(-50%)')) r.negHalfX = true;
  if (tf.contains('translateY(-50%)')) r.negHalfY = true;
  final t3d = RegExp(r'translate3d\(\s*([-\d.]+)px\s*,\s*([-\d.]+)px').firstMatch(tf);
  if (t3d != null) {
    r.tx += double.tryParse(t3d.group(1)!) ?? 0.0;
    r.ty += double.tryParse(t3d.group(2)!) ?? 0.0;
  }
  final tr = RegExp(r'translate\(\s*([-\d.]+)px(?:\s*,\s*([-\d.]+)px)?\s*\)').firstMatch(tf);
  if (tr != null) {
    r.tx += double.tryParse(tr.group(1)!) ?? 0.0;
    if (tr.group(2) != null) r.ty += double.tryParse(tr.group(2)!) ?? 0.0;
  }
  final rot = RegExp(r'rotate\(\s*([-\d.]+)deg\s*\)').firstMatch(tf);
  if (rot != null) r.rotZ = double.tryParse(rot.group(1)!) ?? r.rotZ;
  final sc = RegExp(r'scale\(\s*([-\d.]+)(?:\s*,\s*([-\d.]+))?\s*\)').firstMatch(tf);
  if (sc != null) {
    r.sx = double.tryParse(sc.group(1)!) ?? 1.0;
    r.sy = sc.group(2) != null ? (double.tryParse(sc.group(2)!) ?? r.sx) : r.sx;
  }
}

double? _evalCssCoord(dynamic spec, double refDim) {
  if (spec == null) return null;
  if (spec is num) return spec.toDouble();
  final s = _str(spec).trim();
  if (s.isEmpty) return null;
  if (s.endsWith('%') && !s.contains('(')) {
    final pct = double.tryParse(s.substring(0, s.length - 1));
    return pct != null ? (pct / 100.0) * refDim : null;
  }
  if (s.endsWith('px') && !s.contains('(')) {
    return double.tryParse(s.substring(0, s.length - 2));
  }
  final maxM = RegExp(r'^max\(\s*([-\d.]+)px\s*,\s*(.+)\)$').firstMatch(s);
  if (maxM != null) {
    final floorPx = double.tryParse(maxM.group(1)!) ?? 0.0;
    final inner = _evalCssCoord(maxM.group(2)!, refDim) ?? 0.0;
    return math.max(floorPx, inner);
  }
  final calcM = RegExp(r'^(?:calc\()?\s*([-\d.]+)%\s*([+-])\s*([-\d.]+)px\s*\)?$').firstMatch(s);
  if (calcM != null) {
    final pct = double.tryParse(calcM.group(1)!) ?? 0.0;
    final op = calcM.group(2)!;
    final px = double.tryParse(calcM.group(3)!) ?? 0.0;
    return (pct / 100.0) * refDim + (op == '+' ? px : -px);
  }
  return double.tryParse(s);
}

class _AgStyledText extends StatelessWidget {
  const _AgStyledText(this.text, {super.key, required this.cls});
  final String text;
  final String cls;

  @override
  Widget build(BuildContext context) {
    final r = _AgTwResolved.resolve(cls, null, null);
    final display = r.uppercase ? text.toUpperCase() : text;
    TextDecoration? dec;
    if (r.lineThrough && r.underline) {
      dec = TextDecoration.combine(<TextDecoration>[TextDecoration.lineThrough, TextDecoration.underline]);
    } else if (r.lineThrough) {
      dec = TextDecoration.lineThrough;
    } else if (r.underline) {
      dec = TextDecoration.underline;
    }
    return Text(
      display,
      maxLines: r.truncate ? 1 : null,
      overflow: r.truncate ? TextOverflow.ellipsis : null,
      textAlign: r.textAlign,
      style: TextStyle(
        color: r.textColor,
        fontSize: r.fontSize,
        fontWeight: r.fontWeight,
        letterSpacing: r.letterSpacing,
        height: r.lineHeight,
        fontStyle: r.italic ? FontStyle.italic : null,
        decoration: dec,
        fontFamily: r.isMonoCode ? 'monospace' : null,
        fontFeatures: (r.isMonoNum || r.isMonoCode) ? AgentUiTokens.tabularFeatures : null,
      ),
    );
  }
}

class _AgInlineValue extends StatelessWidget {
  const _AgInlineValue({super.key, required this.value, required this.cls});
  final dynamic value;
  final String cls;

  @override
  Widget build(BuildContext context) {
    final dynamic v = value;
    if (v == null || v is bool) return const SizedBox.shrink();
    if (v is Widget) return _unwrapParentData(v);
    if (v is Iterable) {
      final kids = _unwrapFlexChildren(_buildChildren(v.toList()));
      if (kids.isEmpty) return const SizedBox.shrink();
      if (kids.length == 1) return kids.first;
      return Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        mainAxisSize: MainAxisSize.min,
        children: kids,
      );
    }
    return _AgStyledText(_str(v), cls: cls);
  }
}

/// CSS-faithful Positioned.fill + CustomSingleChildLayout supporting percentage left/top,
/// calc(A% - Bpx), -translate-x-1/2 -translate-y-1/2, and silky interpolated spring gliding.
class _AgPositioned extends StatefulWidget {
  const _AgPositioned({
    super.key,
    required this.cls,
    this.style,
    this.animate,
    required this.child,
  });

  final String cls;
  final dynamic style;
  final dynamic animate;
  final Widget child;

  @override
  State<_AgPositioned> createState() => _AgPositionedState();
}

class _AgPositionedState extends State<_AgPositioned> with SingleTickerProviderStateMixin {
  late _AgTwResolved _fromR = _AgTwResolved.resolve(widget.cls, widget.style, widget.animate);
  late _AgTwResolved _toR = _fromR;
  Curve _curve = AgentUiTokens.silkyCurve;
  late final AnimationController _ctrl = AnimationController(
    vsync: this,
    duration: const Duration(milliseconds: 280),
    value: 1.0,
  );

  static String _posSig(_AgTwResolved r) =>
      '${r.posLeft}|${r.posRight}|${r.posTop}|${r.posBottom}|${r.width}|${r.height}|${r.tx}|${r.ty}';

  static double _estDeltaPct(_AgTwResolved a, _AgTwResolved b) {
    final lA = _evalCssCoord(a.posLeft, 100.0) ?? 0.0;
    final lB = _evalCssCoord(b.posLeft, 100.0) ?? 0.0;
    final tA = _evalCssCoord(a.posTop, 100.0) ?? 0.0;
    final tB = _evalCssCoord(b.posTop, 100.0) ?? 0.0;
    final wA = _evalCssCoord(a.width, 100.0) ?? 0.0;
    final wB = _evalCssCoord(b.width, 100.0) ?? 0.0;
    final dPos = math.sqrt((lB - lA) * (lB - lA) + (tB - tA) * (tB - tA));
    return math.max(dPos, (wB - wA).abs() * 0.5);
  }

  @override
  void didUpdateWidget(covariant _AgPositioned oldWidget) {
    super.didUpdateWidget(oldWidget);
    final nextR = _AgTwResolved.resolve(widget.cls, widget.style, widget.animate);
    if (widget.animate == null) {
      _fromR = nextR;
      _toR = nextR;
      _ctrl.value = 1.0;
      return;
    }
    if (_posSig(_toR) != _posSig(nextR)) {
      final delta = _estDeltaPct(_toR, nextR);
      _fromR = _toR;
      _toR = nextR;
      _ctrl.duration = Duration(milliseconds: delta < 8.0 ? 90 : 280);
      _curve = AgentUiTokens.silkyCurve;
      _ctrl.forward(from: 0.0);
    } else {
      _toR = nextR;
    }
  }

  @override
  void dispose() {
    _ctrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    if (_toR.hidden) {
      return const Positioned(left: 0, top: 0, width: 0, height: 0, child: SizedBox.shrink());
    }

    Widget inner = widget.child;
    if (_toR.pointerEventsNone) {
      inner = IgnorePointer(ignoring: true, child: inner);
    }

    if (widget.animate == null) {
      return Positioned.fill(
        child: CustomSingleChildLayout(
          delegate: _AgCssPosDelegate(_toR, _toR, 1.0),
          child: inner,
        ),
      );
    }

    return Positioned.fill(
      child: AnimatedBuilder(
        animation: _ctrl,
        child: inner,
        builder: (BuildContext _, Widget? ch) {
          final double t = _curve.transform(_ctrl.value);
          return CustomSingleChildLayout(
            delegate: _AgCssPosDelegate(_fromR, _toR, t),
            child: ch,
          );
        },
      ),
    );
  }
}

class _AgCssPosDelegate extends SingleChildLayoutDelegate {
  _AgCssPosDelegate(this.fromR, this.r, this.t);
  final _AgTwResolved fromR;
  final _AgTwResolved r;
  final double t;

  double? _lerpCoord(dynamic aSpec, dynamic bSpec, double refDim) {
    final bVal = _evalCssCoord(bSpec, refDim);
    if (t >= 0.999 || bVal == null) return bVal;
    final aVal = _evalCssCoord(aSpec, refDim);
    if (aVal == null) return bVal;
    return ui.lerpDouble(aVal, bVal, t) ?? bVal;
  }

  @override
  BoxConstraints getConstraintsForChild(BoxConstraints constraints) {
    final w = constraints.maxWidth.isFinite ? constraints.maxWidth : 320.0;
    final h = constraints.maxHeight.isFinite ? constraints.maxHeight : 186.0;

    final left = _lerpCoord(fromR.posLeft, r.posLeft, w);
    final right = _lerpCoord(fromR.posRight, r.posRight, w);
    final top = _lerpCoord(fromR.posTop, r.posTop, h);
    final bottom = _lerpCoord(fromR.posBottom, r.posBottom, h);
    final expW = _lerpCoord(fromR.width, r.width, w);
    final expH = _lerpCoord(fromR.height, r.height, h);

    double minW = r.minWidth ?? 0.0;
    double maxW = r.maxWidth ?? w;
    if (expW != null) {
      minW = expW.clamp(0.0, double.infinity);
      maxW = minW;
    } else if (left != null && right != null) {
      minW = math.max(0.0, w - left - right);
      maxW = minW;
    }

    double minH = r.minHeight ?? 0.0;
    double maxH = r.maxHeight ?? h;
    if (expH != null) {
      minH = expH.clamp(0.0, double.infinity);
      maxH = minH;
    } else if (top != null && bottom != null) {
      minH = math.max(0.0, h - top - bottom);
      maxH = minH;
    }

    return BoxConstraints(
      minWidth: minW,
      maxWidth: math.max(minW, maxW),
      minHeight: minH,
      maxHeight: math.max(minH, maxH),
    );
  }

  @override
  Offset getPositionForChild(Size size, Size childSize) {
    final left = _lerpCoord(fromR.posLeft, r.posLeft, size.width);
    final right = _lerpCoord(fromR.posRight, r.posRight, size.width);
    final top = _lerpCoord(fromR.posTop, r.posTop, size.height);
    final bottom = _lerpCoord(fromR.posBottom, r.posBottom, size.height);

    double dx = 0.0;
    if (left != null) {
      dx = left;
    } else if (right != null) {
      dx = size.width - right - childSize.width;
    }

    double dy = 0.0;
    if (top != null) {
      dy = top;
    } else if (bottom != null) {
      dy = size.height - bottom - childSize.height;
    }

    if (r.negHalfX) dx -= childSize.width * 0.5;
    if (r.negFullX) dx -= childSize.width;
    if (r.negHalfY) dy -= childSize.height * 0.5;
    dx += ui.lerpDouble(fromR.tx, r.tx, t) ?? r.tx;
    dy += ui.lerpDouble(fromR.ty, r.ty, t) ?? r.ty;
    return Offset(dx, dy);
  }

  @override
  bool shouldRelayout(covariant _AgCssPosDelegate old) => true;
}

class _AgBox extends StatelessWidget {
  const _AgBox({
    super.key,
    required this.cls,
    required this.layout,
    required this.children,
    this.inline = false,
    this.style,
    this.animate,
    this.useSurfaceFrame = false,
    this.useSurfaceInset = false,
    this.useBackdropMask = false,
    this.useClipPath = false,
    this.agRef,
    this.onClick,
    this.onPointerMove,
    this.onPointerEnter,
    this.onPointerLeave,
    this.onPointerDown,
    this.onPointerUp,
    this.onPointerCancel,
    this.onKeyDown,
    this.onKeyUp,
    this.onScroll,
    this.isButton = false,
    this.disabled = false,
  });

  final String cls;
  final String layout;
  final List<Widget> children;
  final bool inline;
  final dynamic style;
  final dynamic animate;
  final bool useSurfaceFrame;
  final bool useSurfaceInset;
  final bool useBackdropMask;
  final bool useClipPath;
  final _AgRef? agRef;
  final dynamic onClick;
  final dynamic onPointerMove;
  final dynamic onPointerEnter;
  final dynamic onPointerLeave;
  final dynamic onPointerDown;
  final dynamic onPointerUp;
  final dynamic onPointerCancel;
  final dynamic onKeyDown;
  final dynamic onKeyUp;
  final dynamic onScroll;
  final bool isButton;
  final bool disabled;

  int get colSpan => _AgTwResolved.resolve(cls, style, animate).colSpan;

  @override
  Widget build(BuildContext context) {
    final r = _AgTwResolved.resolve(cls, style, animate);
    if (r.hidden) return const SizedBox.shrink();

    Widget content = _buildLayoutContent(r);

    // Apply CSS color & typography cascading to descendant Text & Lucide Icon widgets
    if (r.textColor != null || r.fontSize != null || r.fontWeight != null || r.isMonoNum || r.isMonoCode || r.letterSpacing != null) {
      content = DefaultTextStyle.merge(
        style: TextStyle(
          color: r.textColor,
          fontSize: r.fontSize,
          fontWeight: r.fontWeight,
          letterSpacing: r.letterSpacing,
          height: r.lineHeight,
          fontFamily: r.isMonoCode ? 'monospace' : null,
          fontFeatures: (r.isMonoNum || r.isMonoCode) ? AgentUiTokens.tabularFeatures : null,
        ),
        child: r.textColor != null
            ? IconTheme.merge(data: IconThemeData(color: r.textColor), child: content)
            : content,
      );
    }

    final pad = r.hasPad ? EdgeInsets.fromLTRB(r.padL, r.padT, r.padR, r.padB) : null;
    final mar = r.hasMar ? EdgeInsets.fromLTRB(r.marL, r.marT, r.marR, r.marB) : null;

    if (useSurfaceFrame) {
      Widget frame = SurfaceFrame(
        padding: pad ?? const EdgeInsets.all(20),
        radius: r.radius ?? AgentUiTokens.radiusFrame,
        child: content,
      );
      if (mar != null) frame = Padding(padding: mar, child: frame);
      return _finalizeInteractive(frame, r);
    }

    if (useSurfaceInset && r.bgColor == null && r.gradFrom == null && r.cssGradient == null && !useBackdropMask) {
      Widget inset = SurfaceInset(
        padding: pad ?? EdgeInsets.zero,
        radius: r.radius ?? AgentUiTokens.radiusInner,
        borderColor: r.borderColor ?? AgentUiTokens.hairline,
        child: content,
      );
      inset = _applySizing(inset, r);
      if (r.overflowHidden) {
        inset = ClipRRect(
          borderRadius: BorderRadius.circular(r.radius ?? AgentUiTokens.radiusInner),
          child: inset,
        );
      }
      if (mar != null) inset = Padding(padding: mar, child: inset);
      return _finalizeInteractive(inset, r);
    }

    Border? border;
    final bColor = r.borderColor ?? AgentUiTokens.hairline;
    if (r.borderW > 0) {
      border = Border.all(color: bColor, width: r.borderW);
    } else if (r.borderTW > 0 || r.borderBW > 0 || r.borderLW > 0) {
      border = Border(
        top: r.borderTW > 0 ? BorderSide(color: bColor, width: r.borderTW) : BorderSide.none,
        bottom: r.borderBW > 0 ? BorderSide(color: bColor, width: r.borderBW) : BorderSide.none,
        left: r.borderLW > 0 ? BorderSide(color: bColor, width: r.borderLW) : BorderSide.none,
      );
    }

    LinearGradient? gradient;
    if (r.gradFrom != null || r.gradTo != null) {
      final cFrom = r.gradFrom ?? Colors.transparent;
      final cTo = r.gradTo ?? Colors.transparent;
      gradient = LinearGradient(
        begin: r.gradBegin,
        end: r.gradEnd,
        colors: r.gradVia != null ? <Color>[cFrom, r.gradVia!, cTo] : <Color>[cFrom, cTo],
      );
    }

    final Gradient? activeGradient = r.cssGradient ?? gradient;
    final hasDecoration = r.bgColor != null || activeGradient != null || border != null || r.radius != null || r.hairlineShadow;
    final borderRadius = (r.radius != null && (r.borderW > 0 || (r.borderTW == 0 && r.borderBW == 0 && r.borderLW == 0)))
        ? BorderRadius.circular(r.radius!)
        : null;

    final decoration = hasDecoration
        ? BoxDecoration(
            color: activeGradient == null ? r.bgColor : null,
            gradient: activeGradient,
            border: border,
            borderRadius: borderRadius,
            boxShadow: r.hairlineShadow
                ? const <BoxShadow>[
                    BoxShadow(color: Color(0x120F172A), blurRadius: 3, offset: Offset(0, 1)),
                  ]
                : null,
          )
        : null;

    final bool hasMatrix = r.tx != 0 || r.ty != 0 || r.sx != 1 || r.sy != 1 || r.rotX != 0 || r.rotY != 0 || r.rotZ != 0;
    Matrix4? mat;
    if (hasMatrix) {
      mat = Matrix4.identity();
      if (r.rotX != 0 || r.rotY != 0) mat.setEntry(3, 2, 0.0012);
      if (r.tx != 0 || r.ty != 0) mat.translate(r.tx, r.ty);
      if (r.rotX != 0) mat.rotateX(r.rotX * math.pi / 180.0);
      if (r.rotY != 0) mat.rotateY(r.rotY * math.pi / 180.0);
      if (r.rotZ != 0) mat.rotateZ(r.rotZ * math.pi / 180.0);
      if (r.sx != 1 || r.sy != 1) mat.scale(r.sx, r.sy);
    }

    final double? fixedW = r.width is num ? (r.width as num).toDouble() : null;
    final double? fixedH = r.height is num ? (r.height as num).toDouble() : null;
    final constraints = (r.minWidth != null || r.maxWidth != null || r.minHeight != null || r.maxHeight != null)
        ? BoxConstraints(
            minWidth: r.minWidth ?? 0.0,
            maxWidth: r.maxWidth ?? double.infinity,
            minHeight: r.minHeight ?? 0.0,
            maxHeight: r.maxHeight ?? double.infinity,
          )
        : null;

    Widget box;
    
    {
      box = AnimatedContainer(
        duration: AgentUiTokens.fastDuration,
        curve: AgentUiTokens.silkyCurve,
        width: fixedW,
        height: fixedH,
        constraints: constraints,
        padding: pad,
        margin: mar,
        decoration: decoration,
        clipBehavior: (r.overflowHidden && decoration != null && borderRadius != null) ? Clip.antiAlias : Clip.none,
        transform: mat,
        transformAlignment: Alignment.center,
        child: content,
      );
    }

    // Percentage width progress bar (width: '84%')
    if (r.width is String && (r.width as String).endsWith('%')) {
      final pct = double.tryParse((r.width as String).substring(0, (r.width as String).length - 1));
      if (pct != null && pct < 100.0) {
        box = TweenAnimationBuilder<double>(
          duration: AgentUiTokens.mediumDuration,
          curve: AgentUiTokens.silkyCurve,
          tween: Tween<double>(end: (pct / 100.0).clamp(0.0, 1.0)),
          builder: (BuildContext _, double factor, Widget? ch) => FractionallySizedBox(
            alignment: Alignment.centerLeft,
            widthFactor: factor,
            child: ch,
          ),
          child: box,
        );
      }
    }

    

    return _finalizeInteractive(box, r);
  }

  Widget _applySizing(Widget w, _AgTwResolved r) {
    final double? fixedW = r.width is num ? (r.width as num).toDouble() : null;
    final double? fixedH = r.height is num ? (r.height as num).toDouble() : null;
    if (fixedW != null || fixedH != null) {
      return SizedBox(width: fixedW, height: fixedH, child: w);
    }
    return w;
  }

  Widget _finalizeInteractive(Widget w, _AgTwResolved r) {
    Widget out = w;
    if (r.opacity < 1.0 || disabled) {
      out = AnimatedOpacity(
        duration: AgentUiTokens.fastDuration,
        opacity: (r.opacity * (disabled ? 0.45 : 1.0)).clamp(0.0, 1.0),
        child: out,
      );
    }
    if (r.pointerEventsNone) {
      out = IgnorePointer(ignoring: true, child: out);
    } else if (onClick != null && !disabled && onPointerMove == null && onPointerDown == null) {
      out = MouseRegion(
        cursor: SystemMouseCursors.click,
        child: GestureDetector(
          behavior: HitTestBehavior.opaque,
          onTapUp: (TapUpDetails d) => _callHandler(onClick, _makePointerEvent(d.localPosition)),
          child: out,
        ),
      );
    }
    if (agRef != null) {
      out = KeyedSubtree(key: agRef!.key, child: out);
    }
    return out;
  }

  Widget _buildLayoutContent(_AgTwResolved r) {
    if (children.isEmpty) return const SizedBox.shrink();

    if (layout == 'stack') {
      final stackKids = _unwrapForStack(children);
      final hasNonPos = stackKids.any((w) => w is! _AgPositioned && w is! Positioned);
      Widget st = Stack(
        fit: hasNonPos ? StackFit.passthrough : StackFit.expand,
        clipBehavior: r.overflowHidden ? Clip.hardEdge : Clip.none,
        children: stackKids,
      );
      if (!hasNonPos && r.height is! num) {
        st = SizedBox(height: r.minHeight ?? 160.0, child: st);
      }
      return st;
    }

    if (layout == 'center') {
      final safeKids = _unwrapFlexChildren(children);
      return Center(
        child: safeKids.length == 1
            ? safeKids.first
            : Column(mainAxisSize: MainAxisSize.min, children: safeKids),
      );
    }

    if (layout.startsWith('grid:')) {
      final cols = int.tryParse(layout.substring(5)) ?? 2;
      final gx = r.gapX ?? r.gap;
      final gy = r.gapY ?? r.gap;
      return _buildGrid(cols, gx, gy);
    }

    if (layout == 'row') {
      final spacing = r.gapX ?? (r.gap > 0 ? r.gap : r.spaceX);
      final rowKids = _unwrapPositionedChildren(children);
      if (r.flexWrap) {
        return Wrap(
          spacing: spacing,
          runSpacing: r.gapY ?? (r.gap > 0 ? r.gap : 6.0),
          crossAxisAlignment: _wrapCross(r.alignItems),
          alignment: _wrapMain(r.justifyContent),
          children: _unwrapFlexChildren(rowKids),
        );
      }
      if (r.overflowXScroll) {
        final spaced = _interleaveGap(_unwrapFlexChildren(rowKids), spacing, true, false);
        Widget scrollRow = SingleChildScrollView(
          scrollDirection: Axis.horizontal,
          controller: agRef?.scrollController,
          child: Row(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: _flexCross(r.alignItems, true),
            textBaseline: r.alignItems == 'baseline' ? TextBaseline.alphabetic : null,
            children: spaced,
          ),
        );
        if (onScroll != null) {
          scrollRow = NotificationListener<ScrollNotification>(
            onNotification: (ScrollNotification _) {
              _callHandler(onScroll);
              return false;
            },
            child: scrollRow,
          );
        }
        return scrollRow;
      }
      final bool hasFlexChild = rowKids.any((Widget w) => w is Expanded || w is Flexible);
      if (hasFlexChild) {
        return LayoutBuilder(
          builder: (BuildContext _, BoxConstraints bc) {
            final bounded = bc.maxWidth.isFinite;
            final safeKids = bounded ? rowKids : _unwrapFlexChildren(rowKids);
            final spaced = _interleaveGap(safeKids, spacing, true, false);
            return Row(
              mainAxisSize: (!bounded || (inline && r.justifyContent != 'between'))
                  ? MainAxisSize.min
                  : MainAxisSize.max,
              mainAxisAlignment: (!bounded && r.justifyContent == 'between')
                  ? MainAxisAlignment.start
                  : _flexMain(r.justifyContent),
              crossAxisAlignment: _flexCross(r.alignItems, true),
              textBaseline: r.alignItems == 'baseline' ? TextBaseline.alphabetic : null,
              children: spaced,
            );
          },
        );
      }
      final spaced = _interleaveGap(rowKids, spacing, true, false);
      return Row(
        mainAxisSize: (inline && r.justifyContent != 'between') ? MainAxisSize.min : MainAxisSize.max,
        mainAxisAlignment: _flexMain(r.justifyContent),
        crossAxisAlignment: _flexCross(r.alignItems, true),
        textBaseline: r.alignItems == 'baseline' ? TextBaseline.alphabetic : null,
        children: spaced,
      );
    }

    // Default: Column (col)
    final spacing = r.gapY ?? (r.gap > 0 ? r.gap : r.spaceY);
    final spaced = _interleaveGap(_unwrapFlexChildren(children), spacing, false, r.divideY);
    Widget col = Column(
      mainAxisSize: MainAxisSize.min,
      mainAxisAlignment: _flexMain(r.justifyContent),
      crossAxisAlignment: _flexCross(r.alignItems, false),
      children: spaced,
    );
    if (r.overflowYScroll && (r.maxHeight != null || r.height is num)) {
      col = SingleChildScrollView(
        scrollDirection: Axis.vertical,
        controller: agRef?.scrollController,
        child: col,
      );
      if (onScroll != null) {
        col = NotificationListener<ScrollNotification>(
          onNotification: (ScrollNotification _) {
            _callHandler(onScroll);
            return false;
          },
          child: col,
        );
      }
    }
    return col;
  }

  Widget _buildGrid(int cols, double gx, double gy) {
    final rows = <Widget>[];
    var curCells = <Widget>[];
    var curSpan = 0;

    void flushRow() {
      if (curCells.isEmpty) return;
      final rowKids = <Widget>[];
      for (var i = 0; i < curCells.length; i++) {
        if (i > 0 && gx > 0) rowKids.add(SizedBox(width: gx));
        rowKids.add(curCells[i]);
      }
      if (curSpan < cols) {
        if (gx > 0) rowKids.add(SizedBox(width: gx));
        rowKids.add(Spacer(flex: cols - curSpan));
      }
      if (rows.isNotEmpty && gy > 0) rows.add(SizedBox(height: gy));
      rows.add(Row(crossAxisAlignment: CrossAxisAlignment.start, children: rowKids));
      curCells = <Widget>[];
      curSpan = 0;
    }

    for (final child in children) {
      int span = 1;
      if (child is _AgBox) {
        span = child.colSpan.clamp(1, cols);
      }
      if (curSpan + span > cols && curCells.isNotEmpty) {
        flushRow();
      }
      curCells.add(Expanded(flex: span, child: child));
      curSpan += span;
      if (curSpan >= cols) flushRow();
    }
    flushRow();

    return LayoutBuilder(
      builder: (BuildContext _, BoxConstraints bc) {
        if (!bc.maxWidth.isFinite) {
          return Wrap(spacing: gx, runSpacing: gy, children: children);
        }
        return Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          mainAxisSize: MainAxisSize.min,
          children: rows,
        );
      },
    );
  }

  List<Widget> _interleaveGap(List<Widget> list, double gap, bool horizontal, bool divideY) {
    if (list.length <= 1 || (gap <= 0 && !divideY)) return list;
    final out = <Widget>[];
    for (var i = 0; i < list.length; i++) {
      if (i > 0) {
        if (divideY && !horizontal) {
          out.add(const Divider(height: 1, thickness: 0.5, color: AgentUiTokens.hairline));
        } else if (gap > 0) {
          out.add(horizontal ? SizedBox(width: gap) : SizedBox(height: gap));
        }
      }
      out.add(list[i]);
    }
    return out;
  }

  MainAxisAlignment _flexMain(String? j) {
    switch (j) {
      case 'between':
        return MainAxisAlignment.spaceBetween;
      case 'center':
        return MainAxisAlignment.center;
      case 'end':
        return MainAxisAlignment.end;
      case 'around':
        return MainAxisAlignment.spaceAround;
      default:
        return MainAxisAlignment.start;
    }
  }

  CrossAxisAlignment _flexCross(String? a, bool isRow) {
    switch (a) {
      case 'center':
        return CrossAxisAlignment.center;
      case 'end':
        return CrossAxisAlignment.end;
      case 'baseline':
        return CrossAxisAlignment.baseline;
      case 'start':
        return CrossAxisAlignment.start;
      case 'stretch':
        return isRow ? CrossAxisAlignment.center : CrossAxisAlignment.stretch;
      default:
        return isRow ? CrossAxisAlignment.center : CrossAxisAlignment.stretch;
    }
  }

  WrapCrossAlignment _wrapCross(String? a) {
    if (a == 'center') return WrapCrossAlignment.center;
    if (a == 'end') return WrapCrossAlignment.end;
    return WrapCrossAlignment.start;
  }

  WrapAlignment _wrapMain(String? j) {
    if (j == 'between') return WrapAlignment.spaceBetween;
    if (j == 'center') return WrapAlignment.center;
    if (j == 'end') return WrapAlignment.end;
    return WrapAlignment.start;
  }
}

/// Crisp 24x24 Lucide vector icon drawn with CustomPainter + _parseSvgPath.
class _AgLucideIcon extends StatelessWidget {
  const _AgLucideIcon({
    super.key,
    required this.name,
    this.cls = '',
    this.sizeProp,
    this.colorProp,
    this.strokeWidthProp,
  });

  final String name;
  final String cls;
  final dynamic sizeProp;
  final dynamic colorProp;
  final dynamic strokeWidthProp;

  @override
  Widget build(BuildContext context) {
    final r = _AgTwResolved.resolve(cls, null, null);
    final double sz = sizeProp != null
        ? _num(sizeProp).toDouble()
        : (r.width is num
            ? (r.width as num).toDouble()
            : (r.height is num ? (r.height as num).toDouble() : 14.0));
    final Color col = _parseCssColor(colorProp) ??
        r.textColor ??
        IconTheme.of(context).color ??
        DefaultTextStyle.of(context).style.color ??
        AgentUiTokens.fgMuted;
    final double sw = strokeWidthProp != null ? _num(strokeWidthProp).toDouble() : 2.0;
    final paths = _kLucideIcons[name] ?? const <String>[];

    Widget icon = CustomPaint(
      size: Size.square(sz),
      painter: _AgLucidePainter(paths: paths, color: col, strokeWidth: sw),
    );
    if (r.rotZ != 0) {
      icon = TweenAnimationBuilder<double>(
        duration: AgentUiTokens.fastDuration,
        curve: AgentUiTokens.silkyCurve,
        tween: Tween<double>(end: r.rotZ * math.pi / 180.0),
        builder: (BuildContext _, double rad, Widget? ch) => Transform.rotate(angle: rad, child: ch),
        child: icon,
      );
    }
    return icon;
  }
}

class _AgLucidePainter extends CustomPainter {
  const _AgLucidePainter({
    required this.paths,
    required this.color,
    required this.strokeWidth,
  });

  final List<String> paths;
  final Color color;
  final double strokeWidth;

  @override
  void paint(Canvas canvas, Size size) {
    if (paths.isEmpty || size.isEmpty) return;
    final scale = math.min(size.width, size.height) / 24.0;
    canvas.save();
    canvas.scale(scale, scale);
    final paint = Paint()
      ..color = color
      ..style = PaintingStyle.stroke
      ..strokeWidth = strokeWidth
      ..strokeCap = StrokeCap.round
      ..strokeJoin = StrokeJoin.round;
    for (final d in paths) {
      canvas.drawPath(_parseSvgPath(d), paint);
    }
    canvas.restore();
  }

  @override
  bool shouldRepaint(covariant _AgLucidePainter old) =>
      old.color != color || old.strokeWidth != strokeWidth || old.paths != paths;
}

/// Complete SVG Path (d) parser supporting M/m, L/l, H/h, V/v, C/c, S/s, Q/q, T/t, A/a, Z/z.
ui.Path _parseSvgPath(String d) {
  final path = ui.Path();
  if (d.isEmpty) return path;
  final tokens = RegExp(r'[MmLlHhVvCcSsQqTtAaZz]|[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?')
      .allMatches(d)
      .map((m) => m.group(0)!)
      .toList();

  var i = 0;
  var cmd = '';
  double cx = 0, cy = 0;
  double startX = 0, startY = 0;
  double prevCtrlX = 0, prevCtrlY = 0;
  var prevCmd = '';

  bool hasNum() => i < tokens.length && !RegExp(r'^[A-Za-z]$').hasMatch(tokens[i]);
  double nextNum() => i < tokens.length ? (double.tryParse(tokens[i++]) ?? 0.0) : 0.0;

  while (i < tokens.length) {
    final tok = tokens[i];
    if (RegExp(r'^[A-Za-z]$').hasMatch(tok)) {
      cmd = tok;
      i++;
    } else if (cmd.isEmpty) {
      break;
    }

    switch (cmd) {
      case 'M':
        cx = nextNum();
        cy = nextNum();
        path.moveTo(cx, cy);
        startX = cx;
        startY = cy;
        cmd = 'L';
        break;
      case 'm':
        cx += nextNum();
        cy += nextNum();
        path.moveTo(cx, cy);
        startX = cx;
        startY = cy;
        cmd = 'l';
        break;
      case 'L':
        while (hasNum()) {
          cx = nextNum();
          cy = nextNum();
          path.lineTo(cx, cy);
        }
        break;
      case 'l':
        while (hasNum()) {
          cx += nextNum();
          cy += nextNum();
          path.lineTo(cx, cy);
        }
        break;
      case 'H':
        while (hasNum()) {
          cx = nextNum();
          path.lineTo(cx, cy);
        }
        break;
      case 'h':
        while (hasNum()) {
          cx += nextNum();
          path.lineTo(cx, cy);
        }
        break;
      case 'V':
        while (hasNum()) {
          cy = nextNum();
          path.lineTo(cx, cy);
        }
        break;
      case 'v':
        while (hasNum()) {
          cy += nextNum();
          path.lineTo(cx, cy);
        }
        break;
      case 'C':
        while (hasNum()) {
          final x1 = nextNum(), y1 = nextNum();
          final x2 = nextNum(), y2 = nextNum();
          cx = nextNum();
          cy = nextNum();
          path.cubicTo(x1, y1, x2, y2, cx, cy);
          prevCtrlX = x2;
          prevCtrlY = y2;
          prevCmd = 'C';
        }
        break;
      case 'c':
        while (hasNum()) {
          final x1 = cx + nextNum(), y1 = cy + nextNum();
          final x2 = cx + nextNum(), y2 = cy + nextNum();
          cx += nextNum();
          cy += nextNum();
          path.cubicTo(x1, y1, x2, y2, cx, cy);
          prevCtrlX = x2;
          prevCtrlY = y2;
          prevCmd = 'c';
        }
        break;
      case 'S':
        while (hasNum()) {
          final x1 = (prevCmd == 'C' || prevCmd == 'c' || prevCmd == 'S' || prevCmd == 's')
              ? 2 * cx - prevCtrlX
              : cx;
          final y1 = (prevCmd == 'C' || prevCmd == 'c' || prevCmd == 'S' || prevCmd == 's')
              ? 2 * cy - prevCtrlY
              : cy;
          final x2 = nextNum(), y2 = nextNum();
          cx = nextNum();
          cy = nextNum();
          path.cubicTo(x1, y1, x2, y2, cx, cy);
          prevCtrlX = x2;
          prevCtrlY = y2;
          prevCmd = 'S';
        }
        break;
      case 's':
        while (hasNum()) {
          final x1 = (prevCmd == 'C' || prevCmd == 'c' || prevCmd == 'S' || prevCmd == 's')
              ? 2 * cx - prevCtrlX
              : cx;
          final y1 = (prevCmd == 'C' || prevCmd == 'c' || prevCmd == 'S' || prevCmd == 's')
              ? 2 * cy - prevCtrlY
              : cy;
          final x2 = cx + nextNum(), y2 = cy + nextNum();
          cx += nextNum();
          cy += nextNum();
          path.cubicTo(x1, y1, x2, y2, cx, cy);
          prevCtrlX = x2;
          prevCtrlY = y2;
          prevCmd = 's';
        }
        break;
      case 'Q':
        while (hasNum()) {
          final x1 = nextNum(), y1 = nextNum();
          cx = nextNum();
          cy = nextNum();
          path.quadraticBezierTo(x1, y1, cx, cy);
          prevCtrlX = x1;
          prevCtrlY = y1;
          prevCmd = 'Q';
        }
        break;
      case 'q':
        while (hasNum()) {
          final x1 = cx + nextNum(), y1 = cy + nextNum();
          cx += nextNum();
          cy += nextNum();
          path.quadraticBezierTo(x1, y1, cx, cy);
          prevCtrlX = x1;
          prevCtrlY = y1;
          prevCmd = 'q';
        }
        break;
      case 'T':
        while (hasNum()) {
          final x1 = (prevCmd == 'Q' || prevCmd == 'q' || prevCmd == 'T' || prevCmd == 't')
              ? 2 * cx - prevCtrlX
              : cx;
          final y1 = (prevCmd == 'Q' || prevCmd == 'q' || prevCmd == 'T' || prevCmd == 't')
              ? 2 * cy - prevCtrlY
              : cy;
          cx = nextNum();
          cy = nextNum();
          path.quadraticBezierTo(x1, y1, cx, cy);
          prevCtrlX = x1;
          prevCtrlY = y1;
          prevCmd = 'T';
        }
        break;
      case 't':
        while (hasNum()) {
          final x1 = (prevCmd == 'Q' || prevCmd == 'q' || prevCmd == 'T' || prevCmd == 't')
              ? 2 * cx - prevCtrlX
              : cx;
          final y1 = (prevCmd == 'Q' || prevCmd == 'q' || prevCmd == 'T' || prevCmd == 't')
              ? 2 * cy - prevCtrlY
              : cy;
          cx += nextNum();
          cy += nextNum();
          path.quadraticBezierTo(x1, y1, cx, cy);
          prevCtrlX = x1;
          prevCtrlY = y1;
          prevCmd = 't';
        }
        break;
      case 'A':
      case 'a':
        final rel = cmd == 'a';
        while (hasNum()) {
          final rx = nextNum().abs();
          final ry = nextNum().abs();
          final rotDeg = nextNum();
          final largeArc = nextNum() != 0;
          final sweep = nextNum() != 0;
          final nx = rel ? cx + nextNum() : nextNum();
          final ny = rel ? cy + nextNum() : nextNum();
          path.arcToPoint(
            Offset(nx, ny),
            radius: Radius.elliptical(rx == 0 ? 0.01 : rx, ry == 0 ? 0.01 : ry),
            rotation: rotDeg,
            largeArc: largeArc,
            clockwise: sweep,
          );
          cx = nx;
          cy = ny;
        }
        break;
      case 'Z':
      case 'z':
        path.close();
        cx = startX;
        cy = startY;
        cmd = '';
        break;
      default:
        cmd = '';
        break;
    }
    if (cmd != 'C' && cmd != 'c' && cmd != 'S' && cmd != 's' && cmd != 'Q' && cmd != 'q' && cmd != 'T' && cmd != 't') {
      prevCmd = cmd;
    }
  }
  return path;
}

/// Fritsch-Carlson monotone cubic spline SVG path generator (buildSmoothPath).
String buildSmoothPath(dynamic rawPoints) => _buildSmoothPath(rawPoints);

String _buildSmoothPath(dynamic rawPoints) {
  final pts = _asList(rawPoints);
  if (pts.isEmpty) return '';
  double px(int i) => _num(_prop(pts[i], 'x')).toDouble();
  double py(int i) => _num(_prop(pts[i], 'y')).toDouble();
  if (pts.length == 1) return 'M ${px(0)} ${py(0)}';
  if (pts.length == 2) return 'M ${px(0)} ${py(0)} L ${px(1)} ${py(1)}';

  final n = pts.length;
  final dx = List<double>.filled(n - 1, 0);
  final dy = List<double>.filled(n - 1, 0);
  final m = List<double>.filled(n - 1, 0);

  for (var i = 0; i < n - 1; i++) {
    dx[i] = px(i + 1) - px(i);
    dy[i] = py(i + 1) - py(i);
    m[i] = dx[i] != 0 ? dy[i] / dx[i] : 0.0;
  }

  final tangents = List<double>.filled(n, 0);
  tangents[0] = m[0];
  tangents[n - 1] = m[n - 2];

  for (var i = 1; i < n - 1; i++) {
    tangents[i] = (m[i - 1] * m[i] <= 0) ? 0.0 : (m[i - 1] + m[i]) / 2.0;
  }

  for (var i = 0; i < n - 1; i++) {
    if (m[i].abs() < 1e-6) {
      tangents[i] = 0.0;
      tangents[i + 1] = 0.0;
    } else {
      final a = tangents[i] / m[i];
      final b = tangents[i + 1] / m[i];
      final h = math.sqrt(a * a + b * b);
      if (h > 3.0) {
        final t = 3.0 / h;
        tangents[i] = t * a * m[i];
        tangents[i + 1] = t * b * m[i];
      }
    }
  }

  final buf = StringBuffer('M ${px(0).toStringAsFixed(2)} ${py(0).toStringAsFixed(2)}');
  for (var i = 0; i < n - 1; i++) {
    final x0 = px(i), y0 = py(i);
    final x1 = px(i + 1), y1 = py(i + 1);
    final seg = dx[i] / 3.0;
    final cp1x = x0 + seg;
    final cp1y = y0 + tangents[i] * seg;
    final cp2x = x1 - seg;
    final cp2y = y1 - tangents[i + 1] * seg;
    buf.write(
      ' C ${cp1x.toStringAsFixed(2)} ${cp1y.toStringAsFixed(2)}, '
      '${cp2x.toStringAsFixed(2)} ${cp2y.toStringAsFixed(2)}, '
      '${x1.toStringAsFixed(2)} ${y1.toStringAsFixed(2)}',
    );
  }
  return buf.toString();
}

class _AgSvgNode {
  const _AgSvgNode(this.tag, this.attrs, [this.children = const <dynamic>[]]);
  final String tag;
  final Map<String, dynamic> attrs;
  final List<dynamic> children;
}

class _AgSvgView extends StatelessWidget {
  const _AgSvgView({
    super.key,
    required this.viewBox,
    required this.cls,
    required this.nodes,
    this.width,
    this.height,
  });

  final String viewBox;
  final dynamic width;
  final dynamic height;
  final String cls;
  final List<dynamic> nodes;

  @override
  Widget build(BuildContext context) {
    final vbParts = viewBox.trim().split(RegExp(r'[,\s]+')).map((s) => double.tryParse(s) ?? 0.0).toList();
    final minX = vbParts.isNotEmpty ? vbParts[0] : 0.0;
    final minY = vbParts.length > 1 ? vbParts[1] : 0.0;
    final vbW = (vbParts.length > 2 && vbParts[2] > 0) ? vbParts[2] : 100.0;
    final vbH = (vbParts.length > 3 && vbParts[3] > 0) ? vbParts[3] : 100.0;

    final r = _AgTwResolved.resolve(cls, null, null);
    final currentColor = r.textColor ??
        IconTheme.of(context).color ??
        DefaultTextStyle.of(context).style.color ??
        AgentUiTokens.fg;

    final double? expW = _parsePxOrNum(width) ?? (r.width is num ? (r.width as num).toDouble() : null);
    final double? expH = _parsePxOrNum(height) ?? (r.height is num ? (r.height as num).toDouble() : null);

    final paintWidget = CustomPaint(
      size: Size(expW ?? vbW, expH ?? vbH),
      painter: _AgSvgScenePainter(
        viewBox: Rect.fromLTWH(minX, minY, vbW, vbH),
        nodes: nodes,
        currentColor: currentColor,
      ),
    );

    if (expW != null && expH != null) {
      return SizedBox(width: expW, height: expH, child: paintWidget);
    }
    if (r.width == '100%' && r.height == '100%') {
      return SizedBox.expand(child: paintWidget);
    }
    return AspectRatio(
      aspectRatio: vbW / vbH,
      child: paintWidget,
    );
  }
}

class _AgSvgScenePainter extends CustomPainter {
  _AgSvgScenePainter({
    required this.viewBox,
    required this.nodes,
    required this.currentColor,
  });

  final Rect viewBox;
  final List<dynamic> nodes;
  final Color currentColor;

  @override
  void paint(Canvas canvas, Size size) {
    if (size.isEmpty || viewBox.width <= 0 || viewBox.height <= 0) return;

    final defs = <String, _AgSvgNode>{};
    _collectDefs(nodes, defs);

    canvas.save();
    final sx = size.width / viewBox.width;
    final sy = size.height / viewBox.height;
    canvas.scale(sx, sy);
    canvas.translate(-viewBox.left, -viewBox.top);

    _paintList(canvas, nodes, defs, 1.0, (sx + sy) * 0.5);
    canvas.restore();
  }

  void _collectDefs(List<dynamic> list, Map<String, _AgSvgNode> defs) {
    for (final item in list) {
      if (item is List) {
        _collectDefs(item, defs);
      } else if (item is _AgSvgNode) {
        final id = _str(item.attrs['id']);
        if (id.isNotEmpty) defs[id] = item;
        if (item.children.isNotEmpty) _collectDefs(item.children, defs);
      }
    }
  }

  void _paintList(Canvas canvas, List<dynamic> list, Map<String, _AgSvgNode> defs, double parentAlpha, double scale) {
    for (final item in list) {
      if (item == null || item is bool) continue;
      if (item is List) {
        _paintList(canvas, item, defs, parentAlpha, scale);
      } else if (item is _AgSvgNode) {
        _paintNode(canvas, item, defs, parentAlpha, scale);
      }
    }
  }

  void _paintNode(Canvas canvas, _AgSvgNode n, Map<String, _AgSvgNode> defs, double parentAlpha, double scale) {
    if (n.tag == 'defs' || n.tag == 'linearGradient' || n.tag == 'radialGradient' ||
        n.tag == 'pattern' || n.tag == 'mask' || n.tag == 'clipPath' ||
        n.tag == 'title' || n.tag == 'filter') {
      return;
    }

    final a = n.attrs;
    double nodeOpacity = a['opacity'] != null ? _num(a['opacity']).toDouble() : 1.0;
    if (a['animate'] is Map && (a['animate'] as Map)['opacity'] != null) {
      nodeOpacity *= _num((a['animate'] as Map)['opacity']).toDouble();
    }
    final alpha = (parentAlpha * nodeOpacity).clamp(0.0, 1.0);
    if (alpha <= 0.001) return;

    final tf = _str(a['transform']);
    final animClip = a['animate'] is Map ? _str((a['animate'] as Map)['clipPath']) : '';
    final hasSave = tf.isNotEmpty || animClip.isNotEmpty;
    if (hasSave) {
      canvas.save();
      if (tf.isNotEmpty) _applySvgTransform(canvas, tf);
      if (animClip.startsWith('inset(')) {
        canvas.clipRect(viewBox);
      }
    }

    switch (n.tag) {
      case 'g':
        _paintList(canvas, n.children, defs, alpha, scale);
        break;
      case 'line':
        final p1 = Offset(_num(a['x1']).toDouble(), _num(a['y1']).toDouble());
        final p2 = Offset(_num(a['x2']).toDouble(), _num(a['y2']).toDouble());
        final path = ui.Path()..moveTo(p1.dx, p1.dy)..lineTo(p2.dx, p2.dy);
        _drawShape(canvas, path, a, defs, alpha, scale, defaultFill: false);
        break;
      case 'rect':
        final x = _num(a['x']).toDouble();
        final y = _num(a['y']).toDouble();
        final w = _num(a['width']).toDouble();
        final h = _num(a['height']).toDouble();
        final rx = _num(a['rx'] ?? a['ry']).toDouble();
        final rect = Rect.fromLTWH(x, y, w, h);
        final path = ui.Path();
        if (rx > 0) {
          path.addRRect(RRect.fromRectAndRadius(rect, Radius.circular(rx)));
        } else {
          path.addRect(rect);
        }
        _drawShape(canvas, path, a, defs, alpha, scale);
        break;
      case 'circle':
        final c = Offset(_num(a['cx']).toDouble(), _num(a['cy']).toDouble());
        final rad = _num(a['r']).toDouble();
        final path = ui.Path()..addOval(Rect.fromCircle(center: c, radius: rad));
        _drawShape(canvas, path, a, defs, alpha, scale);
        break;
      case 'ellipse':
        final c = Offset(_num(a['cx']).toDouble(), _num(a['cy']).toDouble());
        final rx = _num(a['rx']).toDouble();
        final ry = _num(a['ry']).toDouble();
        final path = ui.Path()..addOval(Rect.fromCenter(center: c, width: rx * 2, height: ry * 2));
        _drawShape(canvas, path, a, defs, alpha, scale);
        break;
      case 'polygon':
      case 'polyline':
        final pts = _parsePoints(_str(a['points']));
        if (pts.length >= 2) {
          final path = ui.Path()..moveTo(pts.first.dx, pts.first.dy);
          for (var i = 1; i < pts.length; i++) {
            path.lineTo(pts[i].dx, pts[i].dy);
          }
          if (n.tag == 'polygon') path.close();
          _drawShape(canvas, path, a, defs, alpha, scale, defaultFill: n.tag == 'polygon');
        }
        break;
      case 'path':
        final d = _str(a['d']);
        if (d.isNotEmpty) {
          _drawShape(canvas, _parseSvgPath(d), a, defs, alpha, scale);
        }
        break;
      case 'text':
        _drawSvgText(canvas, n, alpha);
        break;
    }

    if (hasSave) canvas.restore();
  }

  void _drawShape(
    Canvas canvas,
    ui.Path path,
    Map<String, dynamic> a,
    Map<String, _AgSvgNode> defs,
    double alpha,
    double scale, {
    bool defaultFill = true,
  }) {
    final rawFill = a.containsKey('fill') ? _str(a['fill']) : (defaultFill ? 'currentColor' : 'none');
    final fillOpacity = (a['fillOpacity'] != null ? _num(a['fillOpacity']).toDouble() : 1.0) * alpha;

    if (rawFill.isNotEmpty && rawFill != 'none') {
      if (rawFill.startsWith('url(#') && rawFill.endsWith(')')) {
        final refId = rawFill.substring(5, rawFill.length - 1);
        final defNode = defs[refId];
        if (defNode != null && defNode.tag == 'pattern') {
          _paintHatchPattern(canvas, path, fillOpacity);
        } else if (defNode != null && (defNode.tag == 'linearGradient' || defNode.tag == 'radialGradient')) {
          final bounds = path.getBounds();
          final shader = _buildGradientShader(defNode, bounds.isEmpty ? viewBox : bounds, fillOpacity);
          if (shader != null) {
            canvas.drawPath(path, Paint()..style = PaintingStyle.fill..shader = shader);
          }
        }
      } else {
        final fillCol = _parseCssColor(rawFill, currentColor);
        if (fillCol != null && fillCol.alpha > 0) {
          final p = Paint()
            ..style = PaintingStyle.fill
            ..color = fillCol.withAlpha((fillCol.alpha * fillOpacity).round().clamp(0, 255));
          canvas.drawPath(path, p);
        }
      }
    }

    final rawStroke = _str(a['stroke']);
    if (rawStroke.isNotEmpty && rawStroke != 'none') {
      final strokeCol = _parseCssColor(rawStroke, currentColor);
      if (strokeCol != null) {
        final strokeOpacity = (a['strokeOpacity'] != null ? _num(a['strokeOpacity']).toDouble() : 1.0) * alpha;
        var sw = a['strokeWidth'] != null ? _num(a['strokeWidth']).toDouble() : 1.0;
        if (_str(a['vectorEffect']) == 'non-scaling-stroke' && scale > 0) {
          sw = sw / scale;
        }
        final capStr = _str(a['strokeLinecap']);
        final joinStr = _str(a['strokeLinejoin']);
        final p = Paint()
          ..style = PaintingStyle.stroke
          ..strokeWidth = sw
          ..strokeCap = capStr == 'round' ? StrokeCap.round : (capStr == 'square' ? StrokeCap.square : StrokeCap.butt)
          ..strokeJoin = joinStr == 'round' ? StrokeJoin.round : (joinStr == 'bevel' ? StrokeJoin.bevel : StrokeJoin.miter)
          ..color = strokeCol.withAlpha((strokeCol.alpha * strokeOpacity).round().clamp(0, 255));

        final dashStr = _str(a['strokeDasharray']).trim();
        if (dashStr.isNotEmpty && dashStr != 'none') {
          final dashes = dashStr.split(RegExp(r'[,\s]+')).map((s) => double.tryParse(s) ?? 0.0).where((v) => v > 0).toList();
          if (dashes.isNotEmpty) {
            final offset = a['strokeDashoffset'] != null ? _num(a['strokeDashoffset']).toDouble() : 0.0;
            canvas.drawPath(_dashPath(path, dashes, offset), p);
            return;
          }
        }
        canvas.drawPath(path, p);
      }
    }
  }

  void _paintHatchPattern(Canvas canvas, ui.Path clipTarget, double alpha) {
    final bounds = clipTarget.getBounds();
    if (bounds.isEmpty) return;
    canvas.save();
    canvas.clipPath(clipTarget);
    final bgShader = ui.Gradient.linear(
      Offset(bounds.left, bounds.top),
      Offset(bounds.left, bounds.bottom),
      <Color>[
        const Color(0xFF5E3EE0).withAlpha((28 * alpha).round()),
        const Color(0xFF5E3EE0).withAlpha((3 * alpha).round()),
      ],
    );
    canvas.drawRect(bounds, Paint()..shader = bgShader);
    final linePaint = Paint()
      ..color = Colors.white.withAlpha((180 * alpha).round().clamp(0, 255))
      ..strokeWidth = 2.0
      ..style = PaintingStyle.stroke;
    final step = 6.0;
    for (double x = bounds.left - bounds.height; x < bounds.right + bounds.height; x += step) {
      canvas.drawLine(Offset(x, bounds.bottom), Offset(x + bounds.height, bounds.top), linePaint);
    }
    canvas.restore();
  }

  Shader? _buildGradientShader(_AgSvgNode grad, Rect bounds, double alpha) {
    final colors = <Color>[];
    final stops = <double>[];
    for (final ch in grad.children) {
      if (ch is _AgSvgNode && ch.tag == 'stop') {
        final rawOff = _str(ch.attrs['offset']).trim();
        final off = rawOff.endsWith('%')
            ? ((double.tryParse(rawOff.substring(0, rawOff.length - 1)) ?? 0.0) / 100.0)
            : (double.tryParse(rawOff) ?? 0.0);
        final col = _parseCssColor(ch.attrs['stopColor'], currentColor) ?? currentColor;
        final op = ch.attrs['stopOpacity'] != null ? _num(ch.attrs['stopOpacity']).toDouble() : 1.0;
        stops.add(off.clamp(0.0, 1.0));
        colors.add(col.withAlpha((col.alpha * op * alpha).round().clamp(0, 255)));
      }
    }
    if (colors.length < 2) return null;
    if (grad.tag == 'radialGradient') {
      return ui.Gradient.radial(bounds.center, bounds.longestSide * 0.5, colors, stops);
    }
    final x1 = _parseGradCoord(grad.attrs['x1'], 0.0);
    final y1 = _parseGradCoord(grad.attrs['y1'], 0.0);
    final x2 = _parseGradCoord(grad.attrs['x2'], 1.0);
    final y2 = _parseGradCoord(grad.attrs['y2'], 0.0);
    return ui.Gradient.linear(
      Offset(bounds.left + bounds.width * x1, bounds.top + bounds.height * y1),
      Offset(bounds.left + bounds.width * x2, bounds.top + bounds.height * y2),
      colors,
      stops,
    );
  }

  double _parseGradCoord(dynamic raw, double fallback) {
    if (raw == null) return fallback;
    final s = _str(raw).trim();
    if (s.endsWith('%')) return (double.tryParse(s.substring(0, s.length - 1)) ?? (fallback * 100)) / 100.0;
    return double.tryParse(s) ?? fallback;
  }

  ui.Path _dashPath(ui.Path src, List<double> dashes, double dashOffset) {
    final out = ui.Path();
    for (final metric in src.computeMetrics()) {
      var dist = -(dashOffset % dashes.fold(0.0, (a, b) => a + b));
      var idx = 0;
      var draw = true;
      while (dist < metric.length) {
        final len = dashes[idx % dashes.length];
        final start = dist.clamp(0.0, metric.length);
        final end = (dist + len).clamp(0.0, metric.length);
        if (draw && end > start) {
          out.addPath(metric.extractPath(start, end), Offset.zero);
        }
        dist += len;
        draw = !draw;
        idx++;
      }
    }
    return out;
  }

  List<Offset> _parsePoints(String pts) {
    final nums = RegExp(r'[-+]?(?:\d+\.?\d*|\.\d+)')
        .allMatches(pts)
        .map((m) => double.tryParse(m.group(0)!) ?? 0.0)
        .toList();
    final out = <Offset>[];
    for (var i = 0; i + 1 < nums.length; i += 2) {
      out.add(Offset(nums[i], nums[i + 1]));
    }
    return out;
  }

  void _applySvgTransform(Canvas canvas, String tf) {
    final tr = RegExp(r'translate\(\s*([-\d.]+)(?:[,\s]+([-\d.]+))?\s*\)').firstMatch(tf);
    if (tr != null) {
      final tx = double.tryParse(tr.group(1)!) ?? 0.0;
      final ty = tr.group(2) != null ? (double.tryParse(tr.group(2)!) ?? 0.0) : 0.0;
      canvas.translate(tx, ty);
    }
    final rot = RegExp(r'rotate\(\s*([-\d.]+)(?:[,\s]+([-\d.]+)[,\s]+([-\d.]+))?\s*\)').firstMatch(tf);
    if (rot != null) {
      final deg = double.tryParse(rot.group(1)!) ?? 0.0;
      final cx = rot.group(2) != null ? (double.tryParse(rot.group(2)!) ?? 0.0) : 0.0;
      final cy = rot.group(3) != null ? (double.tryParse(rot.group(3)!) ?? 0.0) : 0.0;
      if (cx != 0 || cy != 0) canvas.translate(cx, cy);
      canvas.rotate(deg * math.pi / 180.0);
      if (cx != 0 || cy != 0) canvas.translate(-cx, -cy);
    }
    final sc = RegExp(r'scale\(\s*([-\d.]+)(?:[,\s]+([-\d.]+))?\s*\)').firstMatch(tf);
    if (sc != null) {
      final sx = double.tryParse(sc.group(1)!) ?? 1.0;
      final sy = sc.group(2) != null ? (double.tryParse(sc.group(2)!) ?? sx) : sx;
      canvas.scale(sx, sy);
    }
  }

  void _drawSvgText(Canvas canvas, _AgSvgNode n, double alpha) {
    final buf = StringBuffer();
    void collect(List<dynamic> list) {
      for (final c in list) {
        if (c == null || c is bool) continue;
        if (c is List) {
          collect(c);
        } else if (c is _AgSvgNode) {
          collect(c.children);
        } else {
          buf.write(_str(c));
        }
      }
    }
    collect(n.children);
    final txt = buf.toString().trim();
    if (txt.isEmpty) return;

    final a = n.attrs;
    final x = _num(a['x']).toDouble() + _num(a['dx']).toDouble();
    final y = _num(a['y']).toDouble() + _num(a['dy']).toDouble();
    final fs = a['fontSize'] != null ? _num(a['fontSize']).toDouble() : 10.5;
    final col = (_parseCssColor(a['fill'], currentColor) ?? AgentUiTokens.fgSubtle)
        .withAlpha((alpha * 255).round().clamp(0, 255));
    final fwStr = _str(a['fontWeight']);
    final fw = (fwStr == 'bold' || fwStr == '700' || fwStr == '600')
        ? FontWeight.w600
        : (fwStr == '500' ? FontWeight.w500 : FontWeight.w400);

    final tp = TextPainter(
      text: TextSpan(
        text: txt,
        style: TextStyle(
          color: col,
          fontSize: fs,
          fontWeight: fw,
          fontFeatures: AgentUiTokens.tabularFeatures,
        ),
      ),
      textDirection: TextDirection.ltr,
    )..layout();

    final anchor = _str(a['textAnchor']);
    double dx = x;
    if (anchor == 'middle') {
      dx -= tp.width * 0.5;
    } else if (anchor == 'end') {
      dx -= tp.width;
    }
    final dy = y - tp.height * 0.78;
    tp.paint(canvas, Offset(dx, dy));
  }

  @override
  bool shouldRepaint(covariant _AgSvgScenePainter old) => true;
}

class _AgAnimatedCount extends StatelessWidget {
  const _AgAnimatedCount({
    super.key,
    required this.value,
    this.prefix = '',
    this.suffix = '',
    this.cls = '',
  });

  final double value;
  final String prefix;
  final String suffix;
  final String cls;

  @override
  Widget build(BuildContext context) {
    final isInt = value == value.roundToDouble();
    return TweenAnimationBuilder<double>(
      duration: const Duration(milliseconds: 320),
      curve: AgentUiTokens.silkyCurve,
      tween: Tween<double>(end: value),
      builder: (BuildContext ctx, double v, Widget? _) {
        final txt = isInt ? v.round().toString() : v.toStringAsFixed(1);
        return DefaultTextStyle.merge(
          style: const TextStyle(fontFeatures: AgentUiTokens.tabularFeatures),
          child: _AgStyledText('$prefix$txt$suffix', cls: 'font-mono-num $cls'),
        );
      },
    );
  }
}

class _AgAnimatedCost extends StatelessWidget {
  const _AgAnimatedCost({
    super.key,
    required this.value,
    this.decimals = 2,
    this.cls = '',
  });

  final double value;
  final int decimals;
  final String cls;

  @override
  Widget build(BuildContext context) {
    return TweenAnimationBuilder<double>(
      duration: const Duration(milliseconds: 320),
      curve: AgentUiTokens.silkyCurve,
      tween: Tween<double>(end: value),
      builder: (BuildContext ctx, double v, Widget? _) {
        return DefaultTextStyle.merge(
          style: const TextStyle(fontFeatures: AgentUiTokens.tabularFeatures),
          child: _AgStyledText('\$${v.toStringAsFixed(decimals.clamp(0, 6))}', cls: 'font-mono-num $cls'),
        );
      },
    );
  }
}
