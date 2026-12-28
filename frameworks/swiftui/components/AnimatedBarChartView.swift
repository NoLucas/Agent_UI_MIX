import SwiftUI
import Foundation

// MARK: - AnimatedBarChartView

public struct AnimatedBarChartView: View {
    private let p_props: AgVal
    @State private var autoPlayActive: Bool = true
    @State private var refSizes: [String: CGSize] = [:]
    @State private var _dragOffsets: [String: CGSize] = [:]
    @State private var _dragBases: [String: CGPoint] = [:]
    @State private var _dragPrevTrans: [String: CGSize] = [:]
    @State private var _pointerDownActive: Set<String> = []
    @State private var _timers = AgTimerBag()
    @State private var s_range: AgVal
    @State private var s_hoverIdx: AgVal
    @State private var s_seriesFocus: AgVal
    @State private var s_showTrend: AgVal
    @State private var r_plotRef: AgRefBox
    @State private var r_lastXRef: AgRefBox
    @State private var r_lastYRef: AgRefBox

    public init() {
        let _initProps: AgVal = .dict([:])
        let v_uid: AgVal = .str("uid_uid")
        let v_clsName: AgVal = _initProps["class\u{004E}ame"]
        let v_range: AgVal = AnimatedBarChartView._agUnwrapInit(AgVal.str("7d"))
        self._s_range = State(initialValue: v_range)
        let v_setRange: AgVal = AgVal.noopFn
        let v_hoverIdx: AgVal = AnimatedBarChartView._agUnwrapInit(AgVal.null)
        self._s_hoverIdx = State(initialValue: v_hoverIdx)
        let v_setHoverIdx: AgVal = AgVal.noopFn
        let v_seriesFocus: AgVal = AnimatedBarChartView._agUnwrapInit(AgVal.str("all"))
        self._s_seriesFocus = State(initialValue: v_seriesFocus)
        let v_setSeriesFocus: AgVal = AgVal.noopFn
        let v_showTrend: AgVal = AnimatedBarChartView._agUnwrapInit(AgVal.bool(true))
        self._s_showTrend = State(initialValue: v_showTrend)
        let v_setShowTrend: AgVal = AgVal.noopFn
        let _rb_plotRef = AgRefBox(AnimatedBarChartView._agTargetElement(nil))
        self._r_plotRef = State(initialValue: _rb_plotRef)
        let v_plotRef: AgVal = .dict(["current": _rb_plotRef.current])
        let _db1: AgVal = (AnimatedBarChartView.m_RANGE_DATA)[v_range]
        let v_subtitle: AgVal = _db1["subtitle"]
        let v_points: AgVal = _db1["points"]
        let v_stats: AgVal = (AgVal.makeFn { _args in
            let v_totalAuto: AgVal = (v_points).agInvoke("reduce", [AgVal.makeFn { _args in
                let v_sum: AgVal = (0 < _args.count ? _args[0] : AgVal.null)
                let v_p: AgVal = (1 < _args.count ? _args[1] : AgVal.null)
                return (v_sum).agAdd((v_p)["autonomous"])
            }, AgVal.num(0)])
            let v_totalApprovals: AgVal = (v_points).agInvoke("reduce", [AgVal.makeFn { _args in
                let v_sum: AgVal = (0 < _args.count ? _args[0] : AgVal.null)
                let v_p: AgVal = (1 < _args.count ? _args[1] : AgVal.null)
                return (v_sum).agAdd((v_p)["approvals"])
            }, AgVal.num(0)])
            let v_total: AgVal = (v_totalAuto).agAdd(v_totalApprovals)
            let v_autoPct: AgVal = ((AgVal.bool((v_total).agGt(AgVal.num(0)))).isTruthy ? ((AgVal.mathCall("round", [((v_totalAuto).agDiv(v_total)).agMul(AgVal.num(1000))])).agDiv(AgVal.num(10))) : (AgVal.num(0)))
            let v_peakTotal: AgVal = AgVal.mathCall("max", AgVal.buildArr([.spread((v_points).agInvoke("map", [AgVal.makeFn { _args in
                let v_p: AgVal = (0 < _args.count ? _args[0] : AgVal.null)
                return ((v_p)["autonomous"]).agAdd((v_p)["approvals"])
            }])), .single(AgVal.num(1))]).agItems)
            let v_step: AgVal = ((AgVal.bool((v_peakTotal).agGt(AgVal.num(500)))).isTruthy ? (AgVal.num(250)) : (AgVal.num(100)))
            let v_niceCeiling: AgVal = (AgVal.mathCall("ceil", [(v_peakTotal).agDiv(v_step)])).agMul(v_step)
            let v_yTicks: AgVal = (AgVal.arr([AgVal.num(0), AgVal.num(0.25), AgVal.num(0.5), AgVal.num(0.75), AgVal.num(1)])).agInvoke("map", [AgVal.makeFn { _args in
                let v_f: AgVal = (0 < _args.count ? _args[0] : AgVal.null)
                return AgVal.mathCall("round", [(v_niceCeiling).agMul(v_f)])
            }])
            return AgVal.dict(["totalAuto": v_totalAuto, "totalApprovals": v_totalApprovals, "total": v_total, "autoPct": v_autoPct, "niceCeiling": v_niceCeiling, "yTicks": v_yTicks])
        }).call([])
        let v_layout: AgVal = (AgVal.makeFn { _args in
            let v_n: AgVal = (v_points)["length"]
            let v_slotW: AgVal = (AnimatedBarChartView.m_PLOT_W).agDiv(v_n)
            let v_barGap: AgVal = ((AgVal.bool((v_n).agGte(AgVal.num(14)))).isTruthy ? (AgVal.num(2)) : (AgVal.num(3.5)))
            let v_barW: AgVal = AgVal.mathCall("min", [AgVal.num(18), AgVal.mathCall("max", [AgVal.num(5.5), (((v_slotW).agMul(AgVal.num(0.62))).agSub(v_barGap)).agDiv(AgVal.num(2))])])
            let v_yOf: AgVal = AgVal.makeFn { _args in
                let v_val: AgVal = (0 < _args.count ? _args[0] : AgVal.null)
                return (AnimatedBarChartView.m_BASELINE_Y).agSub(((v_val).agDiv((v_stats)["niceCeiling"])).agMul(AnimatedBarChartView.m_PLOT_H))
            }
            let v_cols: AgVal = (v_points).agInvoke("map", [AgVal.makeFn { _args in
                let v_p: AgVal = (0 < _args.count ? _args[0] : AgVal.null)
                let v_i: AgVal = (1 < _args.count ? _args[1] : AgVal.null)
                let v_centerX: AgVal = ((AnimatedBarChartView.m_PAD)["left"]).agAdd((v_slotW).agMul((v_i).agAdd(AgVal.num(0.5))))
                let v_autoY: AgVal = (v_yOf).call([(v_p)["autonomous"]])
                let v_autoH: AgVal = AgVal.mathCall("max", [AgVal.num(2), (AnimatedBarChartView.m_BASELINE_Y).agSub(v_autoY)])
                let v_appY: AgVal = (v_yOf).call([(v_p)["approvals"]])
                let v_appH: AgVal = AgVal.mathCall("max", [AgVal.num(2), (AnimatedBarChartView.m_BASELINE_Y).agSub(v_appY)])
                let v_totalVal: AgVal = ((v_p)["autonomous"]).agAdd((v_p)["approvals"])
                let v_totalY: AgVal = (v_yOf).call([v_totalVal])
                return AgVal.buildDict([.spread(v_p), .pair(AgVal.("i"), v_i), .pair(AgVal.("centerX"), v_centerX), .pair(AgVal.str("autoX"), ((v_centerX).agSub((v_barGap).agDiv(AgVal.num(2)))).agSub(v_barW)), .pair(AgVal.("autoY"), v_autoY), .pair(AgVal.("autoH"), v_autoH), .pair(AgVal.str("appX"), (v_centerX).agAdd((v_barGap).agDiv(AgVal.num(2)))), .pair(AgVal.("appY"), v_appY), .pair(AgVal.("appH"), v_appH), .pair(AgVal.("totalVal"), v_totalVal), .pair(AgVal.("totalY"), v_totalY), .pair(AgVal.str("autoPct"), ((AgVal.bool((v_totalVal).agGt(AgVal.num(0)))).isTruthy ? ((AgVal.mathCall("round", [(((v_p)["autonomous"]).agDiv(v_totalVal)).agMul(AgVal.num(1000))])).agDiv(AgVal.num(10))) : (AgVal.num(0))))])
            }])
            let v_trendPts: AgVal = (v_cols).agInvoke("map", [AgVal.makeFn { _args in
                let v_c: AgVal = (0 < _args.count ? _args[0] : AgVal.null)
                return AgVal.dict(["x": (v_c)["centerX"], "y": (v_c)["totalY"]])
            }])
            let v_trendPath: AgVal = AnimatedBarChartView.buildSmoothPath(v_trendPts)
            let v_trendAreaPath: AgVal = ((AgVal.bool(((v_trendPts)["length"]).agGt(AgVal.num(0)))).isTruthy ? (AgVal.str((v_trendPath).strVal + " L " + ((((v_trendPts)[((v_trendPts)["length"]).agSub(AgVal.num(1))])["x"]).agInvoke("toFixed", [AgVal.num(2)])).strVal + " " + (AnimatedBarChartView.m_BASELINE_Y).strVal + " L " + ((((v_trendPts)[AgVal.num(0)])["x"]).agInvoke("toFixed", [AgVal.num(2)])).strVal + " " + (AnimatedBarChartView.m_BASELINE_Y).strVal + " Z")) : (AgVal.str("")))
            return AgVal.dict(["cols": v_cols, "barW": v_barW, "slotW": v_slotW, "trendPath": v_trendPath, "trendAreaPath": v_trendAreaPath])
        }).call([])
        let v_activeCol: AgVal = ((AgVal.bool(!(v_hoverIdx).agEq(AgVal.null))).isTruthy ? ((((v_layout)["cols"])[v_hoverIdx]).agCoal(AgVal.null)) : (AgVal.null))
        let v_targetDotY: AgVal = ((v_activeCol).isTruthy ? (((AgVal.bool((v_seriesFocus).agEq(AgVal.str("approvals")))).isTruthy ? ((v_activeCol)["appY"]) : ((((v_showTrend).agAnd(AgVal.bool((v_seriesFocus).agEq(AgVal.str("all"))))).isTruthy ? ((v_activeCol)["totalY"]) : ((v_activeCol)["autoY"]))))) : (AgVal.null))
        let _rb_lastXRef = AgRefBox(((((v_layout)["cols"])[(((v_layout)["cols"])["length"]).agSub(AgVal.num(1))])["centerX"]).agCoal((AnimatedBarChartView.m_PAD)["left"]))
        self._r_lastXRef = State(initialValue: _rb_lastXRef)
        let v_lastXRef: AgVal = .dict(["current": _rb_lastXRef.current])
        let _rb_lastYRef = AgRefBox(((((v_layout)["cols"])[(((v_layout)["cols"])["length"]).agSub(AgVal.num(1))])["totalY"]).agCoal(AnimatedBarChartView.m_BASELINE_Y))
        self._r_lastYRef = State(initialValue: _rb_lastYRef)
        let v_lastYRef: AgVal = .dict(["current": _rb_lastYRef.current])
        self.p_props = _initProps
        _ = v_uid
        _ = v_clsName
        _ = v_range
        _ = v_setRange
        _ = v_hoverIdx
        _ = v_setHoverIdx
        _ = v_seriesFocus
        _ = v_setSeriesFocus
        _ = v_showTrend
        _ = v_setShowTrend
        _ = v_plotRef
        _ = v_subtitle
        _ = v_points
        _ = v_stats
        _ = v_layout
        _ = v_activeCol
        _ = v_targetDotY
        _ = v_lastXRef
        _ = v_lastYRef
    }

    private static let m_RANGE_DATA: AgVal = AgVal.dict(["7d": AgVal.dict(["subtitle": AgVal.str("Daily runs · May 10 – May 16"), "points": AgVal.arr([AgVal.dict(["id": AgVal.str("7-1"), "label": AgVal.str("Sun · May 10"), "shortLabel": AgVal.str("Sun"), "autonomous": AgVal.num(142), "approvals": AgVal.num(18)]), AgVal.dict(["id": AgVal.str("7-2"), "label": AgVal.str("Mon · May 11"), "shortLabel": AgVal.str("Mon"), "autonomous": AgVal.num(218), "approvals": AgVal.num(34)]), AgVal.dict(["id": AgVal.str("7-3"), "label": AgVal.str("Tue · May 12"), "shortLabel": AgVal.str("Tue"), "autonomous": AgVal.num(264), "approvals": AgVal.num(29)]), AgVal.dict(["id": AgVal.str("7-4"), "label": AgVal.str("Wed · May 13"), "shortLabel": AgVal.str("Wed"), "autonomous": AgVal.num(238), "approvals": AgVal.num(41)]), AgVal.dict(["id": AgVal.str("7-5"), "label": AgVal.str("Thu · May 14"), "shortLabel": AgVal.str("Thu"), "autonomous": AgVal.num(312), "approvals": AgVal.num(27)]), AgVal.dict(["id": AgVal.str("7-6"), "label": AgVal.str("Fri · May 15"), "shortLabel": AgVal.str("Fri"), "autonomous": AgVal.num(289), "approvals": AgVal.num(22)]), AgVal.dict(["id": AgVal.str("7-7"), "label": AgVal.str("Sat · May 16"), "shortLabel": AgVal.str("Sat"), "autonomous": AgVal.num(196), "approvals": AgVal.num(14)])])]), "14d": AgVal.dict(["subtitle": AgVal.str("Daily runs · May 3 – May 16"), "points": AgVal.arr([AgVal.dict(["id": AgVal.str("14-1"), "label": AgVal.str("May 3"), "shortLabel": AgVal.str("3"), "autonomous": AgVal.num(128), "approvals": AgVal.num(24)]), AgVal.dict(["id": AgVal.str("14-2"), "label": AgVal.str("May 4"), "shortLabel": AgVal.str("4"), "autonomous": AgVal.num(184), "approvals": AgVal.num(31)]), AgVal.dict(["id": AgVal.str("14-3"), "label": AgVal.str("May 5"), "shortLabel": AgVal.str("5"), "autonomous": AgVal.num(205), "approvals": AgVal.num(36)]), AgVal.dict(["id": AgVal.str("14-4"), "label": AgVal.str("May 6"), "shortLabel": AgVal.str("6"), "autonomous": AgVal.num(192), "approvals": AgVal.num(28)]), AgVal.dict(["id": AgVal.str("14-5"), "label": AgVal.str("May 7"), "shortLabel": AgVal.str("7"), "autonomous": AgVal.num(246), "approvals": AgVal.num(33)]), AgVal.dict(["id": AgVal.str("14-6"), "label": AgVal.str("May 8"), "shortLabel": AgVal.str("8"), "autonomous": AgVal.num(231), "approvals": AgVal.num(26)]), AgVal.dict(["id": AgVal.str("14-7"), "label": AgVal.str("May 9"), "shortLabel": AgVal.str("9"), "autonomous": AgVal.num(164), "approvals": AgVal.num(19)]), AgVal.dict(["id": AgVal.str("14-8"), "label": AgVal.str("May 10"), "shortLabel": AgVal.str("10"), "autonomous": AgVal.num(142), "approvals": AgVal.num(18)]), AgVal.dict(["id": AgVal.str("14-9"), "label": AgVal.str("May 11"), "shortLabel": AgVal.str("11"), "autonomous": AgVal.num(218), "approvals": AgVal.num(34)]), AgVal.dict(["id": AgVal.str("14-10"), "label": AgVal.str("May 12"), "shortLabel": AgVal.str("12"), "autonomous": AgVal.num(264), "approvals": AgVal.num(29)]), AgVal.dict(["id": AgVal.str("14-11"), "label": AgVal.str("May 13"), "shortLabel": AgVal.str("13"), "autonomous": AgVal.num(238), "approvals": AgVal.num(41)]), AgVal.dict(["id": AgVal.str("14-12"), "label": AgVal.str("May 14"), "shortLabel": AgVal.str("14"), "autonomous": AgVal.num(312), "approvals": AgVal.num(27)]), AgVal.dict(["id": AgVal.str("14-13"), "label": AgVal.str("May 15"), "shortLabel": AgVal.str("15"), "autonomous": AgVal.num(289), "approvals": AgVal.num(22)]), AgVal.dict(["id": AgVal.str("14-14"), "label": AgVal.str("May 16"), "shortLabel": AgVal.str("16"), "autonomous": AgVal.num(196), "approvals": AgVal.num(14)])])]), "30d": AgVal.dict(["subtitle": AgVal.str("3-day rollups · Apr 17 – May 16"), "points": AgVal.arr([AgVal.dict(["id": AgVal.str("30-1"), "label": AgVal.str("Apr 17 – 19"), "shortLabel": AgVal.str("A17"), "autonomous": AgVal.num(410), "approvals": AgVal.num(86)]), AgVal.dict(["id": AgVal.str("30-2"), "label": AgVal.str("Apr 20 – 22"), "shortLabel": AgVal.str("A20"), "autonomous": AgVal.num(468), "approvals": AgVal.num(92)]), AgVal.dict(["id": AgVal.str("30-3"), "label": AgVal.str("Apr 23 – 25"), "shortLabel": AgVal.str("A23"), "autonomous": AgVal.num(512), "approvals": AgVal.num(78)]), AgVal.dict(["id": AgVal.str("30-4"), "label": AgVal.str("Apr 26 – 28"), "shortLabel": AgVal.str("A26"), "autonomous": AgVal.num(486), "approvals": AgVal.num(84)]), AgVal.dict(["id": AgVal.str("30-5"), "label": AgVal.str("Apr 29 – May 1"), "shortLabel": AgVal.str("A29"), "autonomous": AgVal.num(564), "approvals": AgVal.num(74)]), AgVal.dict(["id": AgVal.str("30-6"), "label": AgVal.str("May 2 – 4"), "shortLabel": AgVal.str("M2"), "autonomous": AgVal.num(618), "approvals": AgVal.num(81)]), AgVal.dict(["id": AgVal.str("30-7"), "label": AgVal.str("May 5 – 7"), "shortLabel": AgVal.str("M5"), "autonomous": AgVal.num(643), "approvals": AgVal.num(97)]), AgVal.dict(["id": AgVal.str("30-8"), "label": AgVal.str("May 8 – 10"), "shortLabel": AgVal.str("M8"), "autonomous": AgVal.num(537), "approvals": AgVal.num(63)]), AgVal.dict(["id": AgVal.str("30-9"), "label": AgVal.str("May 11 – 13"), "shortLabel": AgVal.str("M11"), "autonomous": AgVal.num(720), "approvals": AgVal.num(104)]), AgVal.dict(["id": AgVal.str("30-10"), "label": AgVal.str("May 14 – 16"), "shortLabel": AgVal.str("M14"), "autonomous": AgVal.num(797), "approvals": AgVal.num(63)])])])])
    private static let m_RANGES: AgVal = AgVal.arr([AgVal.str("7d"), AgVal.str("14d"), AgVal.str("30d")])
    private static let m_W: AgVal = AgVal.num(540)
    private static let m_H: AgVal = AgVal.num(202)
    private static let m_PAD: AgVal = AgVal.dict(["top": AgVal.num(16), "right": AgVal.num(12), "bottom": AgVal.num(26), "left": AgVal.num(38)])
    private static let m_PLOT_W: AgVal = ((AnimatedBarChartView.m_W).agSub((AnimatedBarChartView.m_PAD)["left"])).agSub((AnimatedBarChartView.m_PAD)["right"])
    private static let m_PLOT_H: AgVal = ((AnimatedBarChartView.m_H).agSub((AnimatedBarChartView.m_PAD)["top"])).agSub((AnimatedBarChartView.m_PAD)["bottom"])
    private static let m_BASELINE_Y: AgVal = ((AnimatedBarChartView.m_PAD)["top"]).agAdd(AnimatedBarChartView.m_PLOT_H)

    private static let _agIcons: [String: [String]] = [
    "BarChart3": ["M 12 4 C 16.418 4, 20 7.582, 20 12 C 20 16.418, 16.418 20, 12 20 C 7.582 20, 4 16.418, 4 12 C 4 7.582, 7.582 4, 12 4 Z"]
    ]

    public var body: some View {
        renderContent()

        .onDisappear { _timers.cancelAll() }
    }

    private func buildScope() -> [String: AgVal] {
        let v_clsName: AgVal = p_props["class\u{004E}ame"]
        let _db2: AgVal = (AnimatedBarChartView.m_RANGE_DATA)[s_range]
        let v_subtitle: AgVal = _db2["subtitle"]
        let v_points: AgVal = _db2["points"]
        let v_stats: AgVal = (AgVal.makeFn { _args in
            let v_totalAuto: AgVal = (v_points).agInvoke("reduce", [AgVal.makeFn { _args in
                let v_sum: AgVal = (0 < _args.count ? _args[0] : AgVal.null)
                let v_p: AgVal = (1 < _args.count ? _args[1] : AgVal.null)
                return (v_sum).agAdd((v_p)["autonomous"])
            }, AgVal.num(0)])
            let v_totalApprovals: AgVal = (v_points).agInvoke("reduce", [AgVal.makeFn { _args in
                let v_sum: AgVal = (0 < _args.count ? _args[0] : AgVal.null)
                let v_p: AgVal = (1 < _args.count ? _args[1] : AgVal.null)
                return (v_sum).agAdd((v_p)["approvals"])
            }, AgVal.num(0)])
            let v_total: AgVal = (v_totalAuto).agAdd(v_totalApprovals)
            let v_autoPct: AgVal = ((AgVal.bool((v_total).agGt(AgVal.num(0)))).isTruthy ? ((AgVal.mathCall("round", [((v_totalAuto).agDiv(v_total)).agMul(AgVal.num(1000))])).agDiv(AgVal.num(10))) : (AgVal.num(0)))
            let v_peakTotal: AgVal = AgVal.mathCall("max", AgVal.buildArr([.spread((v_points).agInvoke("map", [AgVal.makeFn { _args in
                let v_p: AgVal = (0 < _args.count ? _args[0] : AgVal.null)
                return ((v_p)["autonomous"]).agAdd((v_p)["approvals"])
            }])), .single(AgVal.num(1))]).agItems)
            let v_step: AgVal = ((AgVal.bool((v_peakTotal).agGt(AgVal.num(500)))).isTruthy ? (AgVal.num(250)) : (AgVal.num(100)))
            let v_niceCeiling: AgVal = (AgVal.mathCall("ceil", [(v_peakTotal).agDiv(v_step)])).agMul(v_step)
            let v_yTicks: AgVal = (AgVal.arr([AgVal.num(0), AgVal.num(0.25), AgVal.num(0.5), AgVal.num(0.75), AgVal.num(1)])).agInvoke("map", [AgVal.makeFn { _args in
                let v_f: AgVal = (0 < _args.count ? _args[0] : AgVal.null)
                return AgVal.mathCall("round", [(v_niceCeiling).agMul(v_f)])
            }])
            return AgVal.dict(["totalAuto": v_totalAuto, "totalApprovals": v_totalApprovals, "total": v_total, "autoPct": v_autoPct, "niceCeiling": v_niceCeiling, "yTicks": v_yTicks])
        }).call([])
        let v_layout: AgVal = (AgVal.makeFn { _args in
            let v_n: AgVal = (v_points)["length"]
            let v_slotW: AgVal = (AnimatedBarChartView.m_PLOT_W).agDiv(v_n)
            let v_barGap: AgVal = ((AgVal.bool((v_n).agGte(AgVal.num(14)))).isTruthy ? (AgVal.num(2)) : (AgVal.num(3.5)))
            let v_barW: AgVal = AgVal.mathCall("min", [AgVal.num(18), AgVal.mathCall("max", [AgVal.num(5.5), (((v_slotW).agMul(AgVal.num(0.62))).agSub(v_barGap)).agDiv(AgVal.num(2))])])
            let v_yOf: AgVal = AgVal.makeFn { _args in
                let v_val: AgVal = (0 < _args.count ? _args[0] : AgVal.null)
                return (AnimatedBarChartView.m_BASELINE_Y).agSub(((v_val).agDiv((v_stats)["niceCeiling"])).agMul(AnimatedBarChartView.m_PLOT_H))
            }
            let v_cols: AgVal = (v_points).agInvoke("map", [AgVal.makeFn { _args in
                let v_p: AgVal = (0 < _args.count ? _args[0] : AgVal.null)
                let v_i: AgVal = (1 < _args.count ? _args[1] : AgVal.null)
                let v_centerX: AgVal = ((AnimatedBarChartView.m_PAD)["left"]).agAdd((v_slotW).agMul((v_i).agAdd(AgVal.num(0.5))))
                let v_autoY: AgVal = (v_yOf).call([(v_p)["autonomous"]])
                let v_autoH: AgVal = AgVal.mathCall("max", [AgVal.num(2), (AnimatedBarChartView.m_BASELINE_Y).agSub(v_autoY)])
                let v_appY: AgVal = (v_yOf).call([(v_p)["approvals"]])
                let v_appH: AgVal = AgVal.mathCall("max", [AgVal.num(2), (AnimatedBarChartView.m_BASELINE_Y).agSub(v_appY)])
                let v_totalVal: AgVal = ((v_p)["autonomous"]).agAdd((v_p)["approvals"])
                let v_totalY: AgVal = (v_yOf).call([v_totalVal])
                return AgVal.buildDict([.spread(v_p), .pair(AgVal.("i"), v_i), .pair(AgVal.("centerX"), v_centerX), .pair(AgVal.str("autoX"), ((v_centerX).agSub((v_barGap).agDiv(AgVal.num(2)))).agSub(v_barW)), .pair(AgVal.("autoY"), v_autoY), .pair(AgVal.("autoH"), v_autoH), .pair(AgVal.str("appX"), (v_centerX).agAdd((v_barGap).agDiv(AgVal.num(2)))), .pair(AgVal.("appY"), v_appY), .pair(AgVal.("appH"), v_appH), .pair(AgVal.("totalVal"), v_totalVal), .pair(AgVal.("totalY"), v_totalY), .pair(AgVal.str("autoPct"), ((AgVal.bool((v_totalVal).agGt(AgVal.num(0)))).isTruthy ? ((AgVal.mathCall("round", [(((v_p)["autonomous"]).agDiv(v_totalVal)).agMul(AgVal.num(1000))])).agDiv(AgVal.num(10))) : (AgVal.num(0))))])
            }])
            let v_trendPts: AgVal = (v_cols).agInvoke("map", [AgVal.makeFn { _args in
                let v_c: AgVal = (0 < _args.count ? _args[0] : AgVal.null)
                return AgVal.dict(["x": (v_c)["centerX"], "y": (v_c)["totalY"]])
            }])
            let v_trendPath: AgVal = AnimatedBarChartView.buildSmoothPath(v_trendPts)
            let v_trendAreaPath: AgVal = ((AgVal.bool(((v_trendPts)["length"]).agGt(AgVal.num(0)))).isTruthy ? (AgVal.str((v_trendPath).strVal + " L " + ((((v_trendPts)[((v_trendPts)["length"]).agSub(AgVal.num(1))])["x"]).agInvoke("toFixed", [AgVal.num(2)])).strVal + " " + (AnimatedBarChartView.m_BASELINE_Y).strVal + " L " + ((((v_trendPts)[AgVal.num(0)])["x"]).agInvoke("toFixed", [AgVal.num(2)])).strVal + " " + (AnimatedBarChartView.m_BASELINE_Y).strVal + " Z")) : (AgVal.str("")))
            return AgVal.dict(["cols": v_cols, "barW": v_barW, "slotW": v_slotW, "trendPath": v_trendPath, "trendAreaPath": v_trendAreaPath])
        }).call([])
        let v_activeCol: AgVal = ((AgVal.bool(!(s_hoverIdx).agEq(AgVal.null))).isTruthy ? ((((v_layout)["cols"])[s_hoverIdx]).agCoal(AgVal.null)) : (AgVal.null))
        let v_targetDotY: AgVal = ((v_activeCol).isTruthy ? (((AgVal.bool((s_seriesFocus).agEq(AgVal.str("approvals")))).isTruthy ? ((v_activeCol)["appY"]) : ((((s_showTrend).agAnd(AgVal.bool((s_seriesFocus).agEq(AgVal.str("all"))))).isTruthy ? ((v_activeCol)["totalY"]) : ((v_activeCol)["autoY"]))))) : (AgVal.null))
        if ((v_activeCol).agAnd(AgVal.bool(!(v_targetDotY).agEq(AgVal.null)))).isTruthy {
            r_lastXRef.current = (v_activeCol)["centerX"]
            r_lastYRef.current = v_targetDotY
        }
        let v_smoothX: AgVal = ((v_activeCol).isTruthy ? ((v_activeCol)["centerX"]) : (r_lastXRef.current))
        let v_smoothY: AgVal = ((AgVal.bool(!(v_targetDotY).agEq(AgVal.null))).isTruthy ? (v_targetDotY) : (r_lastYRef.current))
        let v_displayTotal: AgVal = ((v_activeCol).isTruthy ? ((v_activeCol)["totalVal"]) : ((v_stats)["total"]))
        let v_displayAuto: AgVal = ((v_activeCol).isTruthy ? ((v_activeCol)["autonomous"]) : ((v_stats)["totalAuto"]))
        let v_displayApprovals: AgVal = ((v_activeCol).isTruthy ? ((v_activeCol)["approvals"]) : ((v_stats)["totalApprovals"]))
        let v_displayAutoPct: AgVal = ((v_activeCol).isTruthy ? ((v_activeCol)["autoPct"]) : ((v_stats)["autoPct"]))
        let v_handlePointerMove: AgVal = AgVal.makeFn { _args in
            let v_e: AgVal = (0 < _args.count ? _args[0] : AgVal.null)
            let v_rect: AgVal = (AnimatedBarChartView._agTargetElement(refSizes["plotRef"])).agInvoke("getBoundingClientRect", [])
            if (((v_rect).agNot).agOr(AgVal.bool(((v_rect)["width"]).agLte(AgVal.num(0))))).isTruthy {
                return AgVal.null
            }
            let v_relX: AgVal = ((((v_e)["clientX"]).agSub((v_rect)["left"])).agDiv((v_rect)["width"])).agMul(AnimatedBarChartView.m_W)
            let v_clamped: AgVal = AgVal.mathCall("max", [(AnimatedBarChartView.m_PAD)["left"], AgVal.mathCall("min", [((AnimatedBarChartView.m_W).agSub((AnimatedBarChartView.m_PAD)["right"])).agSub(AgVal.num(0.001)), v_relX])])
            let v_idx: AgVal = AgVal.mathCall("floor", [(((v_clamped).agSub((AnimatedBarChartView.m_PAD)["left"])).agDiv(AnimatedBarChartView.m_PLOT_W)).agMul((v_points)["length"])])
            _ = ({ () -> AgVal in s_hoverIdx = _agResolveNext(s_hoverIdx, AgVal.mathCall("max", [AgVal.num(0), AgVal.mathCall("min", [((v_points)["length"]).agSub(AgVal.num(1)), v_idx])])); return .null })()
            return AgVal.null
        }
        let v_handlePlotKeyDown: AgVal = AgVal.makeFn { _args in
            let v_e: AgVal = (0 < _args.count ? _args[0] : AgVal.null)
            if (AgVal.bool(((v_e)["key"]).agEq(AgVal.str("ArrowRight")))).isTruthy {
                _ = (v_e).agInvoke("preventDefault", [])
                _ = ({ () -> AgVal in s_hoverIdx = _agResolveNext(s_hoverIdx, AgVal.makeFn { _args in
                        let v_prev: AgVal = (0 < _args.count ? _args[0] : AgVal.null)
                        return ((AgVal.bool((v_prev).agEq(AgVal.null))).isTruthy ? (AgVal.num(0)) : (AgVal.mathCall("min", [((v_points)["length"]).agSub(AgVal.num(1)), (v_prev).agAdd(AgVal.num(1))])))
                    }); return .null })()
            } else {
                if (AgVal.bool(((v_e)["key"]).agEq(AgVal.str("ArrowLeft")))).isTruthy {
                    _ = (v_e).agInvoke("preventDefault", [])
                    _ = ({ () -> AgVal in s_hoverIdx = _agResolveNext(s_hoverIdx, AgVal.makeFn { _args in
                            let v_prev: AgVal = (0 < _args.count ? _args[0] : AgVal.null)
                            return ((AgVal.bool((v_prev).agEq(AgVal.null))).isTruthy ? (((v_points)["length"]).agSub(AgVal.num(1))) : (AgVal.mathCall("max", [AgVal.num(0), (v_prev).agSub(AgVal.num(1))])))
                        }); return .null })()
                } else {
                    if (AgVal.bool(((v_e)["key"]).agEq(AgVal.str("Home")))).isTruthy {
                        _ = (v_e).agInvoke("preventDefault", [])
                        _ = ({ () -> AgVal in s_hoverIdx = _agResolveNext(s_hoverIdx, AgVal.num(0)); return .null })()
                    } else {
                        if (AgVal.bool(((v_e)["key"]).agEq(AgVal.str("End")))).isTruthy {
                            _ = (v_e).agInvoke("preventDefault", [])
                            _ = ({ () -> AgVal in s_hoverIdx = _agResolveNext(s_hoverIdx, ((v_points)["length"]).agSub(AgVal.num(1))); return .null })()
                        } else {
                            if (AgVal.bool(((v_e)["key"]).agEq(AgVal.str("Escape")))).isTruthy {
                                _ = ({ () -> AgVal in s_hoverIdx = _agResolveNext(s_hoverIdx, AgVal.null); return .null })()
                            }
                        }
                    }
                }
            }
            return AgVal.null
        }
        let v_toggleSeries: AgVal = AgVal.makeFn { _args in
            let v_target: AgVal = (0 < _args.count ? _args[0] : AgVal.null)
            _ = ({ () -> AgVal in s_seriesFocus = _agResolveNext(s_seriesFocus, AgVal.makeFn { _args in
                    let v_prev: AgVal = (0 < _args.count ? _args[0] : AgVal.null)
                    return ((AgVal.bool((v_prev).agEq(v_target))).isTruthy ? (AgVal.str("all")) : (v_target))
                }); return .null })()
            return AgVal.null
        }
        let v_leftPct: AgVal = ((v_smoothX).agDiv(AnimatedBarChartView.m_W)).agMul(AgVal.num(100))
        let v_dotTopPct: AgVal = ((v_smoothY).agDiv(AnimatedBarChartView.m_H)).agMul(AgVal.num(100))
        let v_dotColor: AgVal = ((AgVal.bool((s_seriesFocus).agEq(AgVal.str("approvals")))).isTruthy ? (AgVal.str("var(--chart-amber)")) : ((((s_showTrend).agAnd(AgVal.bool((s_seriesFocus).agEq(AgVal.str("all"))))).isTruthy ? (AgVal.str("var(--chart-slate-line)")) : (AgVal.str("var(--chart-blue)")))))
        let v_tooltipSide: AgVal = ((AgVal.bool((v_leftPct).agGt(AgVal.num(56)))).isTruthy ? (AgVal.str("left")) : (AgVal.str("right")))
        let v_clipId: AgVal = AgVal.str("bar-clip-" + (AgVal.str("uid_uid")).strVal)
        let v_trendFillId: AgVal = AgVal.str("bar-trend-fill-" + (AgVal.str("uid_uid")).strVal)
        let v_autoGradId: AgVal = AgVal.str("bar-auto-grad-" + (AgVal.str("uid_uid")).strVal)
        let v_appGradId: AgVal = AgVal.str("bar-app-grad-" + (AgVal.str("uid_uid")).strVal)
        return ["class\u{004E}ame": v_clsName, "subtitle": v_subtitle, "points": v_points, "stats": v_stats, "layout": v_layout, "activeCol": v_activeCol, "targetDotY": v_targetDotY, "smoothX": v_smoothX, "smoothY": v_smoothY, "displayTotal": v_displayTotal, "displayAuto": v_displayAuto, "displayApprovals": v_displayApprovals, "displayAutoPct": v_displayAutoPct, "handlePointerMove": v_handlePointerMove, "handlePlotKeyDown": v_handlePlotKeyDown, "toggleSeries": v_toggleSeries, "leftPct": v_leftPct, "dotTopPct": v_dotTopPct, "dotColor": v_dotColor, "tooltipSide": v_tooltipSide, "clipId": v_clipId, "trendFillId": v_trendFillId, "autoGradId": v_autoGradId, "appGradId": v_appGradId]
    }

    private func renderContent() -> AnyView {
        let _env = buildScope()
        let v_clsName: AgVal = _env["class\u{004E}ame"] ?? .null
        let v_subtitle: AgVal = _env["subtitle"] ?? .null
        let v_points: AgVal = _env["points"] ?? .null
        let v_stats: AgVal = _env["stats"] ?? .null
        let v_layout: AgVal = _env["layout"] ?? .null
        let v_activeCol: AgVal = _env["activeCol"] ?? .null
        let v_targetDotY: AgVal = _env["targetDotY"] ?? .null
        let v_smoothX: AgVal = _env["smoothX"] ?? .null
        let v_smoothY: AgVal = _env["smoothY"] ?? .null
        let v_displayTotal: AgVal = _env["displayTotal"] ?? .null
        let v_displayAuto: AgVal = _env["displayAuto"] ?? .null
        let v_displayApprovals: AgVal = _env["displayApprovals"] ?? .null
        let v_displayAutoPct: AgVal = _env["displayAutoPct"] ?? .null
        let v_handlePointerMove: AgVal = _env["handlePointerMove"] ?? .null
        let v_handlePlotKeyDown: AgVal = _env["handlePlotKeyDown"] ?? .null
        let v_toggleSeries: AgVal = _env["toggleSeries"] ?? .null
        let v_leftPct: AgVal = _env["leftPct"] ?? .null
        let v_dotTopPct: AgVal = _env["dotTopPct"] ?? .null
        let v_dotColor: AgVal = _env["dotColor"] ?? .null
        let v_tooltipSide: AgVal = _env["tooltipSide"] ?? .null
        let v_clipId: AgVal = _env["clipId"] ?? .null
        let v_trendFillId: AgVal = _env["trendFillId"] ?? .null
        let v_autoGradId: AgVal = _env["autoGradId"] ?? .null
        let v_appGradId: AgVal = _env["appGradId"] ?? .null
        return AnyView(
        Group {
            ({ () -> AnyView in
                let _sub = VStack(alignment: .leading, spacing: 0) {
                    ({ () -> AnyView in
                        let _sub = HStack(alignment: .top, spacing: 8) {
                            ({ () -> AnyView in
                                let _sub = VStack(alignment: .leading, spacing: 0) {
                                    HStack(alignment: .center, spacing: 8) {
                                        AgLucideIcon(paths: AnimatedBarChartView._agIcons["BarChart3"] ?? [], size: 14, color: AnimatedBarChartView._agColorFromVal(AgVal.str("var(--chart-blue)"), fallback: AgentUI.ColorToken.fg))
                                        Text("Autonomy vs. Approvals")
                                        .font(.system(size: 13.5, weight: .medium))
                                        .monospacedDigit()
                                        .foregroundStyle(AgentUI.ColorToken.fgStrong)
                                    }
                                    VStack(alignment: .leading, spacing: 0) {
                                        _AgBlurSwapLabelView(text: (v_subtitle).strVal)
                                        .font(.system(size: 11, weight: .regular))
                                        .monospacedDigit()
                                        .foregroundStyle(AgentUI.ColorToken.fgSubtle)
                                    }
                                    .padding(EdgeInsets(top: 2, leading: 0, bottom: 0, trailing: 0))
                                }
                                return AnyView(_sub)
                            })()
                            Spacer(minLength: 8)
                            ({ () -> AnyView in
                                let _sub = HStack(alignment: .center, spacing: 2) {
                                    ForEach(Array((AnimatedBarChartView.m_RANGES).agItems.enumerated()), id: \.offset) { _fi3, _fe4 in
                                        ({ () -> AnyView in
                                            let _fa5: [AgVal] = [_fe4, .num(Double(_fi3))]
                                            let v_key: AgVal = (0 < _fa5.count ? _fa5[0] : AgVal.null)
                                            let v_active: AgVal = AgVal.bool((s_range).agEq(v_key))
                                            return AnyView(({ () -> AnyView in
                                                let _sub = Button(action: { withAnimation(AgentUI.Motion.snappy) { _ = (AgVal.makeFn { _args in
                                                            _ = ({ () -> AgVal in s_range = _agResolveNext(s_range, v_key); return .null })()
                                                            _ = ({ () -> AgVal in s_hoverIdx = _agResolveNext(s_hoverIdx, AgVal.null); return .null })()
                                                            return AgVal.null
                                                        }).call([AnimatedBarChartView._agMakePointerEvent(.zero, size: nil)]) } }) {
                                                    HStack(alignment: .center, spacing: 0) {
                                                        ({ () -> AnyView in
                                                            if (v_active).isTruthy {
                                                                return AnyView(Rectangle().fill(AgentUI.ColorToken.surface)
                                                                .background(RoundedRectangle(cornerRadius: 6, style: .continuous).fill(AgentUI.ColorToken.surface))
                                                                .overlay(RoundedRectangle(cornerRadius: 6, style: .continuous).strokeBorder(AgentUI.ColorToken.hairline, lineWidth: 0.5)))
                                                            }
                                                            return AnyView(EmptyView())
                                                        })()
                                                        HStack(alignment: .firstTextBaseline, spacing: 3) {
                                                            AnimatedBarChartView._agRenderVal(v_key)
                                                            .font(.system(size: 12.5, weight: .medium))
                                                            .foregroundStyle(AgentUI.ColorToken.fgSubtle)
                                                        }
                                                    }
                                                    .padding(EdgeInsets(top: 2, leading: 10, bottom: 2, trailing: 10))
                                                    .modifier(_AgDynamicTwModifier(cls: (AnimatedBarChartView._agCn([AgVal.str("relative z-10 cursor-pointer rounded-[6px] px-2.5 py-0.5 font-medium transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35"), ((v_active).isTruthy ? (AgVal.str("text-[var(--fg-strong)]")) : (AgVal.str("text-[var(--fg-subtle)] hover:text-[var(--fg-muted)]")))])).strVal, cornerRadius: 6))
                                                }
                                                .buttonStyle(.plain)
                                                return AnyView(_sub)
                                            })())
                                        })()
                                    }
                                }
                                .padding(EdgeInsets(top: 2, leading: 2, bottom: 2, trailing: 2))
                                .background(RoundedRectangle(cornerRadius: 8, style: .continuous).fill(AgentUI.ColorToken.surfaceSubtle))
                                return AnyView(_sub)
                            })()
                        }
                        .padding(EdgeInsets(top: 0, leading: 0, bottom: 12, trailing: 0))
                        return AnyView(_sub)
                    })()
                    ({ () -> AnyView in
                        let _sub = HStack(alignment: .center, spacing: 6) {
                            ({ () -> AnyView in
                                let _sub = Button(action: { withAnimation(AgentUI.Motion.snappy) { _ = (AgVal.makeFn { _args in
                                            return (v_toggleSeries).call([AgVal.str("autonomous")])
                                        }).call([AnimatedBarChartView._agMakePointerEvent(.zero, size: nil)]) } }) {
                                    HStack(alignment: .center, spacing: 6) {
                                        Rectangle().fill(AnimatedBarChartView._agColorFromVal(AgVal.str("var(--chart-blue)"), fallback: Color.clear))
                                        .frame(width: 8)
                                        .frame(height: 8)
                                        .background(AnimatedBarChartView._agBackgroundView(AgVal.str("var(--chart-blue)"), cornerRadius: 2.5))
                                        Text("Autonomous")
                                        .font(.system(size: 11, weight: .regular))
                                        .monospacedDigit()
                                        .foregroundStyle(AgentUI.ColorToken.fgMuted)
                                    }
                                    .padding(EdgeInsets(top: 4, leading: 8, bottom: 4, trailing: 8))
                                    .background(RoundedRectangle(cornerRadius: 7, style: .continuous).fill(AgentUI.ColorToken.surfaceSubtle))
                                    .modifier(_AgDynamicTwModifier(cls: (AnimatedBarChartView._agCn([AgVal.str("inline-flex cursor-pointer items-center gap-1.5 rounded-[7px] px-2 py-1 transition-[opacity,background-color] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35"), ((AgVal.bool((s_seriesFocus).agEq(AgVal.str("approvals")))).isTruthy ? (AgVal.str("opacity-45 hover:opacity-80")) : (AgVal.str("bg-[var(--chart-tile)] hover:bg-[var(--surface-hover)]")))])).strVal, cornerRadius: 7))
                                    .opacity(0.45)
                                }
                                .buttonStyle(.plain)
                                return AnyView(_sub)
                            })()
                            ({ () -> AnyView in
                                let _sub = Button(action: { withAnimation(AgentUI.Motion.snappy) { _ = (AgVal.makeFn { _args in
                                            return (v_toggleSeries).call([AgVal.str("approvals")])
                                        }).call([AnimatedBarChartView._agMakePointerEvent(.zero, size: nil)]) } }) {
                                    HStack(alignment: .center, spacing: 6) {
                                        Rectangle().fill(AnimatedBarChartView._agColorFromVal(AgVal.str("var(--chart-amber)"), fallback: Color.clear))
                                        .frame(width: 8)
                                        .frame(height: 8)
                                        .background(AnimatedBarChartView._agBackgroundView(AgVal.str("var(--chart-amber)"), cornerRadius: 2.5))
                                        Text("Approvals")
                                        .font(.system(size: 11, weight: .regular))
                                        .monospacedDigit()
                                        .foregroundStyle(AgentUI.ColorToken.fgMuted)
                                    }
                                    .padding(EdgeInsets(top: 4, leading: 8, bottom: 4, trailing: 8))
                                    .background(RoundedRectangle(cornerRadius: 7, style: .continuous).fill(AgentUI.ColorToken.surfaceSubtle))
                                    .modifier(_AgDynamicTwModifier(cls: (AnimatedBarChartView._agCn([AgVal.str("inline-flex cursor-pointer items-center gap-1.5 rounded-[7px] px-2 py-1 transition-[opacity,background-color] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35"), ((AgVal.bool((s_seriesFocus).agEq(AgVal.str("autonomous")))).isTruthy ? (AgVal.str("opacity-45 hover:opacity-80")) : (AgVal.str("bg-[var(--chart-tile)] hover:bg-[var(--surface-hover)]")))])).strVal, cornerRadius: 7))
                                    .opacity(0.45)
                                }
                                .buttonStyle(.plain)
                                return AnyView(_sub)
                            })()
                            ({ () -> AnyView in
                                let _sub = Button(action: { withAnimation(AgentUI.Motion.snappy) { _ = (AgVal.makeFn { _args in
                                            return ({ () -> AgVal in s_showTrend = _agResolveNext(s_showTrend, AgVal.makeFn { _args in
                                                    let v_prev: AgVal = (0 < _args.count ? _args[0] : AgVal.null)
                                                    return (v_prev).agNot
                                                }); return .null })()
                                        }).call([AnimatedBarChartView._agMakePointerEvent(.zero, size: nil)]) } }) {
                                    HStack(alignment: .center, spacing: 6) {
                                        Rectangle().fill(AnimatedBarChartView._agColorFromVal(AgVal.str("var(--chart-slate-line)"), fallback: Color.clear))
                                        .frame(width: 10)
                                        .frame(height: 2)
                                        .background(AnimatedBarChartView._agBackgroundView(AgVal.str("var(--chart-slate-line)"), cornerRadius: 999))
                                        Text("Total trend")
                                        .font(.system(size: 11, weight: .regular))
                                        .monospacedDigit()
                                        .foregroundStyle(AgentUI.ColorToken.fgMuted)
                                    }
                                    .padding(EdgeInsets(top: 4, leading: 8, bottom: 4, trailing: 8))
                                    .background(RoundedRectangle(cornerRadius: 7, style: .continuous).fill(AgentUI.ColorToken.surfaceSubtle))
                                    .modifier(_AgDynamicTwModifier(cls: (AnimatedBarChartView._agCn([AgVal.str("inline-flex cursor-pointer items-center gap-1.5 rounded-[7px] px-2 py-1 transition-[opacity,background-color] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35"), ((s_showTrend).isTruthy ? (AgVal.str("bg-[var(--chart-tile)] hover:bg-[var(--surface-hover)]")) : (AgVal.str("opacity-45 hover:opacity-80")))])).strVal, cornerRadius: 7))
                                    .opacity(0.45)
                                }
                                .buttonStyle(.plain)
                                return AnyView(_sub)
                            })()
                        }
                        .padding(EdgeInsets(top: 0, leading: 0, bottom: 12, trailing: 0))
                        return AnyView(_sub)
                    })()
                    ({ () -> AnyView in
                        let _sub = VStack(alignment: .leading, spacing: 0) {
                            Canvas { _ctx, _sz in
                                let _vb = AnimatedBarChartView._agParseViewBox((AgVal.str("0 0 " + (AnimatedBarChartView.m_W).strVal + " " + (AnimatedBarChartView.m_H).strVal)).strVal, fallbackW: (AgVal.num(0)).cgFloat, fallbackH: (AgVal.num(0)).cgFloat)
                                let _sx = _sz.width / Swift.max(1.0, _vb.w)
                                let _sy = _sz.height / Swift.max(1.0, _vb.h)
                                var _grads: [String: AgSvgFill] = [:]
                                _grads[(v_trendFillId).strVal] = AgSvgFill(colors: [AnimatedBarChartView._agResolveSvgColor(AgVal.str("var(--chart-blue)"), opacity: AgVal.str("0.16")), AnimatedBarChartView._agResolveSvgColor(AgVal.str("var(--chart-blue)"), opacity: AgVal.str("0"))], isRadial: false, x1: (AgVal.str("0")).cgFloat, y1: (AgVal.str("0")).cgFloat, x2: (AgVal.str("0")).cgFloat, y2: (AgVal.str("1")).cgFloat)
                                _grads[(v_autoGradId).strVal] = AgSvgFill(colors: [AnimatedBarChartView._agResolveSvgColor(AgVal.str("var(--chart-blue)"), opacity: AgVal.str("0.92")), AnimatedBarChartView._agResolveSvgColor(AgVal.str("var(--chart-blue)"), opacity: AgVal.str("0.62"))], isRadial: false, x1: (AgVal.str("0")).cgFloat, y1: (AgVal.str("0")).cgFloat, x2: (AgVal.str("0")).cgFloat, y2: (AgVal.str("1")).cgFloat)
                                _grads[(v_appGradId).strVal] = AgSvgFill(colors: [AnimatedBarChartView._agResolveSvgColor(AgVal.str("var(--chart-amber)"), opacity: AgVal.str("0.92")), AnimatedBarChartView._agResolveSvgColor(AgVal.str("var(--chart-amber)"), opacity: AgVal.str("0.64"))], isRadial: false, x1: (AgVal.str("0")).cgFloat, y1: (AgVal.str("0")).cgFloat, x2: (AgVal.str("0")).cgFloat, y2: (AgVal.str("1")).cgFloat)
                                for (_si6, _se7) in ((v_stats)["yTicks"]).agItems.enumerated() {
                                    let _sa8: [AgVal] = [_se7, .num(Double(_si6))]
                                    let v_val: AgVal = (0 < _sa8.count ? _sa8[0] : AgVal.null)
                                    let v_y: AgVal = (AnimatedBarChartView.m_BASELINE_Y).agSub(((v_val).agDiv((v_stats)["niceCeiling"])).agMul(AnimatedBarChartView.m_PLOT_H))
                                    do {
                                        var _gCtx9 = _ctx
                                        AnimatedBarChartView._agDrawSvgShape(&_gCtx9, path: AnimatedBarChartView._agLinePath((AnimatedBarChartView.m_PAD)["left"], v_y, (AnimatedBarChartView.m_W).agSub((AnimatedBarChartView.m_PAD)["right"]), v_y, _vb, _sx, _sy), size: _sz, fill: .str("none"), fillOp: .num(0), stroke: ((AgVal.bool((v_val).agEq(AgVal.num(0)))).isTruthy ? (AgVal.str("var(--chart-axis-zero)")) : (AgVal.str("var(--chart-grid)"))), strokeOp: AgVal.num(1), strokeW: AgVal.str("1"), dash: AgVal.str(""), dashOff: AgVal.num(0), cap: AgVal.str("round"), opacity: AgVal.num(1), grads: _grads)
                                        AnimatedBarChartView._agDrawSvgText(&_gCtx9, text: (v_val).strVal, x: ((AnimatedBarChartView.m_PAD)["left"]).agSub(AgVal.num(8)), y: (v_y).agAdd(AgVal.num(3.5)), fontSize: AgVal.str("10.5"), anchor: AgVal.str("end"), fill: AgVal.str("var(--fg-subtle)"), opacity: AgVal.num(1), vb: _vb, sx: _sx, sy: _sy)
                                    }
                                }
                                if (s_showTrend).isTruthy {
                                    AnimatedBarChartView._agDrawSvgShape(&_ctx, path: _agParseSvgPath(((v_layout)["trendAreaPath"]).strVal, minX: _vb.minX, minY: _vb.minY, sx: _sx, sy: _sy), size: _sz, fill: AgVal.str("url(#" + (v_trendFillId).strVal + ")"), fillOp: AgVal.num(1), stroke: AgVal.str("none"), strokeOp: AgVal.num(1), strokeW: AgVal.num(1.5), dash: AgVal.str(""), dashOff: AgVal.num(0), cap: AgVal.str("round"), opacity: AgVal.num(1), grads: _grads)
                                }
                                do {
                                    var _gCtx10 = _ctx
                                    for (_si11, _se12) in ((v_layout)["cols"]).agItems.enumerated() {
                                        let _sa13: [AgVal] = [_se12, .num(Double(_si11))]
                                        let v_col: AgVal = (0 < _sa13.count ? _sa13[0] : AgVal.null)
                                        let v_idx: AgVal = (1 < _sa13.count ? _sa13[1] : AgVal.null)
                                        let v_isHovered: AgVal = AgVal.bool((s_hoverIdx).agEq(v_idx))
                                        let v_isDimmed: AgVal = (AgVal.bool(!(s_hoverIdx).agEq(AgVal.null))).agAnd((v_isHovered).agNot)
                                        let _db14: AgVal = AgVal.num(0)
                                        let v_delay: AgVal = _db14["delay"]
                                        let v_duration: AgVal = _db14["duration"]
                                        let v_autoOpacity: AgVal = ((AgVal.bool((s_seriesFocus).agEq(AgVal.str("approvals")))).isTruthy ? (AgVal.num(0.16)) : (((v_isDimmed).isTruthy ? (AgVal.num(0.42)) : (((v_isHovered).isTruthy ? (AgVal.num(1)) : (AgVal.num(0.88)))))))
                                        let v_appOpacity: AgVal = ((AgVal.bool((s_seriesFocus).agEq(AgVal.str("autonomous")))).isTruthy ? (AgVal.num(0.16)) : (((v_isDimmed).isTruthy ? (AgVal.num(0.42)) : (((v_isHovered).isTruthy ? (AgVal.num(1)) : (AgVal.num(0.88)))))))
                                        do {
                                            var _gCtx15 = _gCtx10
                                            AnimatedBarChartView._agDrawSvgShape(&_gCtx15, path: AnimatedBarChartView._agRectPath((v_col)["autoX"], AgVal.num(0), (v_layout)["barW"], AgVal.num(0), AgVal.num(3), _vb, _sx, _sy), size: _sz, fill: AgVal.str("url(#" + (v_autoGradId).strVal + ")"), fillOp: AgVal.num(1), stroke: AgVal.str("none"), strokeOp: AgVal.num(1), strokeW: AgVal.num(1.5), dash: AgVal.str(""), dashOff: AgVal.num(0), cap: AgVal.str("round"), opacity: AgVal.num(1), grads: _grads)
                                            AnimatedBarChartView._agDrawSvgShape(&_gCtx15, path: AnimatedBarChartView._agRectPath((v_col)["appX"], AgVal.num(0), (v_layout)["barW"], AgVal.num(0), AgVal.num(3), _vb, _sx, _sy), size: _sz, fill: AgVal.str("url(#" + (v_appGradId).strVal + ")"), fillOp: AgVal.num(1), stroke: AgVal.str("none"), strokeOp: AgVal.num(1), strokeW: AgVal.num(1.5), dash: AgVal.str(""), dashOff: AgVal.num(0), cap: AgVal.str("round"), opacity: AgVal.num(1), grads: _grads)
                                        }
                                    }
                                }
                                if (s_showTrend).isTruthy {
                                    do {
                                        var _gCtx16 = _ctx
                                        AnimatedBarChartView._agDrawSvgShape(&_gCtx16, path: _agParseSvgPath(((v_layout)["trendPath"]).strVal, minX: _vb.minX, minY: _vb.minY, sx: _sx, sy: _sy), size: _sz, fill: AgVal.str("none"), fillOp: AgVal.num(1), stroke: AgVal.str("var(--surface)"), strokeOp: AgVal.num(1), strokeW: AgVal.str("4"), dash: AgVal.str(""), dashOff: AgVal.num(0), cap: AgVal.str("round"), opacity: AgVal.num(1), grads: _grads)
                                        AnimatedBarChartView._agDrawSvgShape(&_gCtx16, path: _agParseSvgPath(((v_layout)["trendPath"]).strVal, minX: _vb.minX, minY: _vb.minY, sx: _sx, sy: _sy), size: _sz, fill: AgVal.str("none"), fillOp: AgVal.num(1), stroke: AgVal.str("var(--chart-slate-line)"), strokeOp: AgVal.num(1), strokeW: AgVal.str("1.65"), dash: AgVal.str(""), dashOff: AgVal.num(0), cap: AgVal.str("round"), opacity: AgVal.num(1), grads: _grads)
                                    }
                                }
                                for (_si17, _se18) in ((v_layout)["cols"]).agItems.enumerated() {
                                    let _sa19: [AgVal] = [_se18, .num(Double(_si17))]
                                    let v_col: AgVal = (0 < _sa19.count ? _sa19[0] : AgVal.null)
                                    let v_idx: AgVal = (1 < _sa19.count ? _sa19[1] : AgVal.null)
                                    let v_showLabel: AgVal = ((AgVal.bool(!(s_range).agEq(AgVal.str("14d")))).agOr(AgVal.bool(((v_idx).agMod(AgVal.num(2))).agEq(AgVal.num(0))))).agOr(AgVal.bool((v_idx).agEq((((v_layout)["cols"])["length"]).agSub(AgVal.num(1)))))
                                    let v_isHovered: AgVal = AgVal.bool((s_hoverIdx).agEq(v_idx))
                                    if (((v_showLabel).agNot).agAnd((v_isHovered).agNot)).isTruthy {
                                        return AnyView(EmptyView())
                                    }
                                    AnimatedBarChartView._agDrawSvgText(&_ctx, text: ((v_col)["shortLabel"]).strVal, x: (v_col)["centerX"], y: (AnimatedBarChartView.m_H).agSub(AgVal.num(6)), fontSize: AgVal.str("10.5"), anchor: AgVal.str("middle"), fill: ((v_isHovered).isTruthy ? (AgVal.str("var(--fg-strong)")) : (AgVal.str("var(--fg-subtle)"))), opacity: AgVal.num(1), vb: _vb, sx: _sx, sy: _sy)
                                }
                            }
                            .aspectRatio(AnimatedBarChartView._agSvgAspect((AgVal.str("0 0 " + (AnimatedBarChartView.m_W).strVal + " " + (AnimatedBarChartView.m_H).strVal)).strVal, w: (AgVal.num(0)).cgFloat, h: (AgVal.num(0)).cgFloat), contentMode: .fit)
                            .frame(maxWidth: .infinity)
                            ({ () -> AnyView in
                                if (v_activeCol).isTruthy {
                                    return AnyView(Group {
                                        Rectangle().fill(Color.clear)
                                        .frame(width: 1)
                                        .overlay(RoundedRectangle(cornerRadius: 0, style: .continuous).strokeBorder(Color(.sRGB, red: 0.4431, green: 0.4431, blue: 0.4784, opacity: 0.4000), lineWidth: 1))
                                        .allowsHitTesting(false)
                                        Rectangle().fill(AgentUI.ColorToken.surface)
                                        .frame(width: 9)
                                        .frame(height: 9)
                                        .background(RoundedRectangle(cornerRadius: 999, style: .continuous).fill(AgentUI.ColorToken.surface))
                                        .overlay(RoundedRectangle(cornerRadius: 999, style: .continuous).strokeBorder(AnimatedBarChartView._agColorFromVal(v_dotColor, fallback: AgentUI.ColorToken.hairline), lineWidth: 1))
                                        .allowsHitTesting(false)
                                        ({ () -> AnyView in
                                            let _sub = VStack(alignment: .leading, spacing: 0) {
                                                ({ () -> AnyView in
                                                    let _sub = HStack(alignment: .center, spacing: 8) {
                                                        HStack(alignment: .firstTextBaseline, spacing: 3) {
                                                            AnimatedBarChartView._agRenderVal((v_activeCol)["label"])
                                                            .font(.system(size: 10.5, weight: .regular))
                                                            .monospacedDigit()
                                                            .foregroundStyle(AgentUI.ColorToken.fgSubtle)
                                                        }
                                                        Spacer(minLength: 8)
                                                        Text(verbatim: (([((v_activeCol)["autoPct"]).strVal, "% auto "] as [String]).joined()).trimmingCharacters(in: .whitespaces))
                                                        .font(.system(size: 10.5, weight: .medium))
                                                        .monospacedDigit()
                                                        .foregroundStyle(Color(.sRGB, red: 0.0157, green: 0.4706, blue: 0.3412, opacity: 1.0000))
                                                    }
                                                    return AnyView(_sub)
                                                })()
                                                ({ () -> AnyView in
                                                    let _sub = VStack(alignment: .leading, spacing: 0) {
                                                        ({ () -> AnyView in
                                                            let _sub = HStack(alignment: .center, spacing: 12) {
                                                                HStack(alignment: .center, spacing: 6) {
                                                                    Rectangle().fill(AnimatedBarChartView._agColorFromVal(AgVal.str("var(--chart-blue)"), fallback: Color.clear))
                                                                    .frame(width: 8)
                                                                    .frame(height: 8)
                                                                    .background(AnimatedBarChartView._agBackgroundView(AgVal.str("var(--chart-blue)"), cornerRadius: 2))
                                                                    Text("Autonomous")
                                                                    .font(.system(size: 11.5, weight: .regular))
                                                                    .monospacedDigit()
                                                                    .foregroundStyle(AgentUI.ColorToken.fgMuted)
                                                                }
                                                                Spacer(minLength: 12)
                                                                HStack(alignment: .firstTextBaseline, spacing: 3) {
                                                                    AnimatedBarChartView._agRenderVal(((v_activeCol)["autonomous"]).agInvoke("toLocaleString", [AgVal.str("en-US")]))
                                                                    .font(.system(size: 11.5, weight: .medium))
                                                                    .monospacedDigit()
                                                                    .foregroundStyle(AgentUI.ColorToken.fgStrong)
                                                                }
                                                            }
                                                            return AnyView(_sub)
                                                        })()
                                                        ({ () -> AnyView in
                                                            let _sub = HStack(alignment: .center, spacing: 12) {
                                                                HStack(alignment: .center, spacing: 6) {
                                                                    Rectangle().fill(AnimatedBarChartView._agColorFromVal(AgVal.str("var(--chart-amber)"), fallback: Color.clear))
                                                                    .frame(width: 8)
                                                                    .frame(height: 8)
                                                                    .background(AnimatedBarChartView._agBackgroundView(AgVal.str("var(--chart-amber)"), cornerRadius: 2))
                                                                    Text("Approvals")
                                                                    .font(.system(size: 11.5, weight: .regular))
                                                                    .monospacedDigit()
                                                                    .foregroundStyle(AgentUI.ColorToken.fgMuted)
                                                                }
                                                                Spacer(minLength: 12)
                                                                HStack(alignment: .firstTextBaseline, spacing: 3) {
                                                                    AnimatedBarChartView._agRenderVal(((v_activeCol)["approvals"]).agInvoke("toLocaleString", [AgVal.str("en-US")]))
                                                                    .font(.system(size: 11.5, weight: .medium))
                                                                    .monospacedDigit()
                                                                    .foregroundStyle(AgentUI.ColorToken.fgStrong)
                                                                }
                                                            }
                                                            return AnyView(_sub)
                                                        })()
                                                        ({ () -> AnyView in
                                                            let _sub = HStack(alignment: .center, spacing: 12) {
                                                                Text("Total runs")
                                                                .font(.system(size: 11.5, weight: .regular))
                                                                .monospacedDigit()
                                                                .foregroundStyle(AgentUI.ColorToken.fgSubtle)
                                                                Spacer(minLength: 12)
                                                                HStack(alignment: .firstTextBaseline, spacing: 3) {
                                                                    AnimatedBarChartView._agRenderVal(((v_activeCol)["totalVal"]).agInvoke("toLocaleString", [AgVal.str("en-US")]))
                                                                    .font(.system(size: 11.5, weight: .medium))
                                                                    .monospacedDigit()
                                                                    .foregroundStyle(AgentUI.ColorToken.fgStrong)
                                                                }
                                                            }
                                                            .padding(EdgeInsets(top: 4, leading: 0, bottom: 0, trailing: 0))
                                                            .overlay(alignment: .top) { Rectangle().fill(AgentUI.ColorToken.hairline).frame(height: 1) }
                                                            .padding(EdgeInsets(top: 4, leading: 0, bottom: 0, trailing: 0))
                                                            return AnyView(_sub)
                                                        })()
                                                    }
                                                    .padding(EdgeInsets(top: 6, leading: 0, bottom: 0, trailing: 0))
                                                    return AnyView(_sub)
                                                })()
                                            }
                                            .padding(EdgeInsets(top: 10, leading: 12, bottom: 10, trailing: 12))
                                            .frame(minWidth: 168, alignment: .leading)
                                            .modifier(_AgCssTransformModifier(spec: (((AgVal.bool((v_tooltipSide).agEq(AgVal.str("left")))).isTruthy ? (AgVal.str("translateX(-100%)")) : (AgVal.str("translateX(0)")))).strVal, origin: (AgVal.str("center")).strVal))
                                            .allowsHitTesting(false)
                                            return AnyView(_sub)
                                        })()
                                    })
                                }
                                return AnyView(EmptyView())
                            })()
                        }
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .background(GeometryReader { _g in Color.clear.onAppear { refSizes["plotRef"] = _g.size }.onChange(of: _g.size) { _, _ns in refSizes["plotRef"] = _ns } })
                        .contentShape(Rectangle())
                        .onContinuousHover { _phase in
                            switch _phase {
                            case .active(let _pt):
                                withAnimation(Animation.interactiveSpring(response: 0.16, dampingFraction: 0.92)) {
                                    _ = (v_handlePointerMove).call([AnimatedBarChartView._agMakePointerEvent(_pt, size: refSizes["plotRef"])])
                                }
                            case .ended:
                                withAnimation(Animation.interactiveSpring(response: 0.16, dampingFraction: 0.92)) {
                                    _ = (AgVal.makeFn { _args in
                                        return ({ () -> AgVal in s_hoverIdx = _agResolveNext(s_hoverIdx, AgVal.null); return .null })()
                                    }).call([AnimatedBarChartView._agMakePointerEvent(.zero, size: refSizes["plotRef"])])
                                }
                            }
                        }
                        .gesture(DragGesture(minimumDistance: 0).onChanged { _v in
                            withAnimation(Animation.interactiveSpring(response: 0.16, dampingFraction: 0.92)) {
                                if !_pointerDownActive.contains("plotRef") { _ = _pointerDownActive.insert("plotRef"); _ = (v_handlePointerMove).call([AnimatedBarChartView._agMakePointerEvent(_v.startLocation, size: refSizes["plotRef"])]) }
                                _ = (v_handlePointerMove).call([AnimatedBarChartView._agMakePointerEvent(_v.location, size: refSizes["plotRef"])])
                            }
                        }.onEnded { _v in
                            withAnimation(AgentUI.Motion.snappy) {
                                _ = _pointerDownActive.remove("plotRef")
                                _ = (AgVal.makeFn { _args in
                                    return ({ () -> AgVal in s_hoverIdx = _agResolveNext(s_hoverIdx, AgVal.null); return .null })()
                                }).call([AnimatedBarChartView._agMakePointerEvent(_v.location, size: refSizes["plotRef"])])
                            }
                        })
                        .focusable()
                        .onKeyPress { _press in
                            let _ev = AnimatedBarChartView._agMakeKeyEvent(_press)
                            withAnimation(AgentUI.Motion.snappy) { _ = (v_handlePlotKeyDown).call([_ev]) }
                            return .handled
                        }
                        return AnyView(_sub)
                    })()
                    ({ () -> AnyView in
                        let _sub = VStack(alignment: .leading, spacing: 10) {
                            ({ () -> AnyView in
                                let _sub = VStack(alignment: .leading, spacing: 0) {
                                    ({ () -> AnyView in
                                        let _sub = VStack(alignment: .leading, spacing: 0) {
                                            ({ () -> AnyView in
                                                if (v_activeCol).isTruthy {
                                                    return AnyView(AnimatedBarChartView._agRenderVal((v_activeCol)["label"])
                                                    .font(.system(size: 11, weight: .regular))
                                                    .monospacedDigit()
                                                    .foregroundStyle(AgentUI.ColorToken.fgSubtle))
                                                } else {
                                                    return AnyView(AnimatedBarChartView._agRenderVal(AgVal.str("Total runs · " + (s_range).strVal))
                                                    .font(.system(size: 11, weight: .regular))
                                                    .monospacedDigit()
                                                    .foregroundStyle(AgentUI.ColorToken.fgSubtle))
                                                }
                                            })()
                                        }
                                        return AnyView(_sub)
                                    })()
                                    ({ () -> AnyView in
                                        let _sub = HStack(alignment: .firstTextBaseline, spacing: 6) {
                                            HStack(alignment: .firstTextBaseline, spacing: 3) {
                                                Text(verbatim: (v_displayTotal).strVal)
                                                .font(.system(size: 18, weight: .medium))
                                                .foregroundStyle(AgentUI.ColorToken.fgStrong)
                                                .monospacedDigit()
                                                .contentTransition(.numericText())
                                                .animation(AgentUI.Motion.snappy, value: (v_displayTotal).doubleVal)
                                            }
                                            Text("runs")
                                            .font(.system(size: 11, weight: .regular))
                                            .monospacedDigit()
                                            .foregroundStyle(AgentUI.ColorToken.fgSubtle)
                                        }
                                        .padding(EdgeInsets(top: 4, leading: 0, bottom: 0, trailing: 0))
                                        return AnyView(_sub)
                                    })()
                                }
                                .surfaceInset(cornerRadius: AgentUI.Radius.inner, padding: EdgeInsets(top: 10, leading: 14, bottom: 10, trailing: 14))
                                return AnyView(_sub)
                            })()
                            ({ () -> AnyView in
                                let _sub = VStack(alignment: .leading, spacing: 0) {
                                    HStack(alignment: .center, spacing: 6) {
                                        Rectangle().fill(AnimatedBarChartView._agColorFromVal(AgVal.str("var(--chart-blue)"), fallback: Color.clear))
                                        .frame(width: 6)
                                        .frame(height: 6)
                                        .background(AnimatedBarChartView._agBackgroundView(AgVal.str("var(--chart-blue)"), cornerRadius: 999))
                                        Text("Autonomous")
                                        .font(.system(size: 11, weight: .regular))
                                        .monospacedDigit()
                                        .foregroundStyle(AgentUI.ColorToken.fgSubtle)
                                    }
                                    ({ () -> AnyView in
                                        let _sub = HStack(alignment: .center, spacing: 6) {
                                            HStack(alignment: .firstTextBaseline, spacing: 3) {
                                                Text(verbatim: (v_displayAuto).strVal)
                                                .font(.system(size: 18, weight: .medium))
                                                .foregroundStyle(AgentUI.ColorToken.fgStrong)
                                                .monospacedDigit()
                                                .contentTransition(.numericText())
                                                .animation(AgentUI.Motion.snappy, value: (v_displayAuto).doubleVal)
                                            }
                                            ({ () -> AnyView in
                                                let _sub = HStack(alignment: .firstTextBaseline, spacing: 3) {
                                                    Text(verbatim: ([(v_displayAutoPct).strVal, (AgVal.str("%")).strVal] as [String]).joined())
                                                    .font(.system(size: 10.5, weight: .medium))
                                                    .foregroundStyle(Color(.sRGB, red: 0.0157, green: 0.4706, blue: 0.3412, opacity: 1.0000))
                                                    .monospacedDigit()
                                                    .contentTransition(.numericText())
                                                    .animation(AgentUI.Motion.snappy, value: (v_displayAutoPct).doubleVal)
                                                }
                                                .padding(EdgeInsets(top: 1, leading: 6, bottom: 1, trailing: 6))
                                                .background(RoundedRectangle(cornerRadius: 5, style: .continuous).fill(Color(.sRGB, red: 0.0627, green: 0.7255, blue: 0.5059, opacity: 0.1200)))
                                                return AnyView(_sub)
                                            })()
                                        }
                                        .padding(EdgeInsets(top: 4, leading: 0, bottom: 0, trailing: 0))
                                        return AnyView(_sub)
                                    })()
                                }
                                .surfaceInset(cornerRadius: AgentUI.Radius.inner, padding: EdgeInsets(top: 10, leading: 14, bottom: 10, trailing: 14))
                                return AnyView(_sub)
                            })()
                            ({ () -> AnyView in
                                let _sub = VStack(alignment: .leading, spacing: 0) {
                                    HStack(alignment: .center, spacing: 6) {
                                        Rectangle().fill(AnimatedBarChartView._agColorFromVal(AgVal.str("var(--chart-amber)"), fallback: Color.clear))
                                        .frame(width: 6)
                                        .frame(height: 6)
                                        .background(AnimatedBarChartView._agBackgroundView(AgVal.str("var(--chart-amber)"), cornerRadius: 999))
                                        Text("Human approvals")
                                        .font(.system(size: 11, weight: .regular))
                                        .monospacedDigit()
                                        .foregroundStyle(AgentUI.ColorToken.fgSubtle)
                                    }
                                    ({ () -> AnyView in
                                        let _sub = HStack(alignment: .firstTextBaseline, spacing: 6) {
                                            HStack(alignment: .firstTextBaseline, spacing: 3) {
                                                Text(verbatim: (v_displayApprovals).strVal)
                                                .font(.system(size: 18, weight: .medium))
                                                .foregroundStyle(AgentUI.ColorToken.fgStrong)
                                                .monospacedDigit()
                                                .contentTransition(.numericText())
                                                .animation(AgentUI.Motion.snappy, value: (v_displayApprovals).doubleVal)
                                            }
                                            Text("gates")
                                            .font(.system(size: 11, weight: .regular))
                                            .monospacedDigit()
                                            .foregroundStyle(AgentUI.ColorToken.fgSubtle)
                                        }
                                        .padding(EdgeInsets(top: 4, leading: 0, bottom: 0, trailing: 0))
                                        return AnyView(_sub)
                                    })()
                                }
                                .surfaceInset(cornerRadius: AgentUI.Radius.inner, padding: EdgeInsets(top: 10, leading: 14, bottom: 10, trailing: 14))
                                return AnyView(_sub)
                            })()
                        }
                        .padding(EdgeInsets(top: 14, leading: 0, bottom: 0, trailing: 0))
                        return AnyView(_sub)
                    })()
                }
                .surfaceFrame(cornerRadius: AgentUI.Radius.frame, padding: EdgeInsets(top: 20, leading: 20, bottom: 20, trailing: 20))
                .modifier(_AgDynamicTwModifier(cls: (AnimatedBarChartView._agCn([AgVal.str("surface-frame font-mono-num flex flex-col p-5"), v_clsName])).strVal, cornerRadius: 0))
                return AnyView(_sub)
            })()
        }
        )
    }

    private static func _agUnwrapInit(_ v: AgVal) -> AgVal {
        if case .fn(_, let f) = v { return f([]) }
        return v
    }

    private static func _agResolveMotionAnim(_ anim: AgVal, variants: AgVal, custom: AgVal) -> AgVal {
        if case .dict = anim { return anim }
        if case .str(let key) = anim, !key.isEmpty, case .dict(let vd) = variants, let entry = vd[key] {
            if case .fn(_, let f) = entry { return f([custom]) }
            if case .dict = entry { return entry }
        }
        return .dict([:])
    }

    private static func _agMakePanInfo(_ v: DragGesture.Value, prev: CGSize, allowX: Bool, allowY: Bool, isStart: Bool = false) -> AgVal {
        let pt = isStart ? v.startLocation : v.location
        let ox = allowX && !isStart ? Double(v.translation.width) : 0.0
        let oy = allowY && !isStart ? Double(v.translation.height) : 0.0
        let dx = allowX && !isStart ? Double(v.translation.width - prev.width) : 0.0
        let dy = allowY && !isStart ? Double(v.translation.height - prev.height) : 0.0
        let vx = allowX && !isStart ? Double(v.predictedEndTranslation.width - v.translation.width) * 4.0 : 0.0
        let vy = allowY && !isStart ? Double(v.predictedEndTranslation.height - v.translation.height) * 4.0 : 0.0
        return .dict([
        "point": .dict(["x": .num(Double(pt.x)), "y": .num(Double(pt.y))]),
        "offset": .dict(["x": .num(ox), "y": .num(oy)]),
        "delta": .dict(["x": .num(dx), "y": .num(dy)]),
        "velocity": .dict(["x": .num(vx), "y": .num(vy)])
        ])
    }

    private static func _agClampDragVal(_ val: Double, constraints: AgVal, minKey: String, maxKey: String, stageSpan: CGFloat?, selfSpan: CGFloat, animBase: Double) -> Double {
        if !constraints[minKey].isNull || !constraints[maxKey].isNull {
            let lo = constraints[minKey].isNull ? -1e9 : constraints[minKey].doubleVal
            let hi = constraints[maxKey].isNull ? 1e9 : constraints[maxKey].doubleVal
            return Swift.min(hi, Swift.max(lo, val))
        }
        if let sp = stageSpan, sp > 0 {
            let lo = -animBase
            let hi = Swift.max(0.0, Double(sp - selfSpan)) - animBase
            return Swift.min(hi, Swift.max(lo, val))
        }
        return val
    }

    private static func _agButtonVariant(_ v: AgVal) -> AgentButtonVariant {
        switch v.strVal {
        case "primary": return .primary
        case "ghost": return .ghost
        default: return .secondary
        }
    }

    private static func _agCn(_ parts: [AgVal]) -> AgVal {
        var tokens: [String] = []
        for p in parts where p.isTruthy {
            let s = p.strVal.trimmingCharacters(in: .whitespacesAndNewlines)
            if !s.isEmpty && s != "true" && s != "false" { tokens.append(s) }
        }
        return .str(tokens.joined(separator: " "))
    }

    private static func _agFormatDuration(_ secVal: AgVal) -> AgVal {
        let s = Swift.max(0, Int(Foundation.floor(secVal.doubleVal)))
        if s < 60 { return .str("\(s)s") }
        let m = s / 60
        let rem = s % 60
        return .str(String(format: "%dm %02ds", m, rem))
    }

    private static func _agDefaultFormatCost(_ amtVal: AgVal) -> AgVal {
        .str(String(format: "$%.2f", amtVal.doubleVal))
    }

    private static func _agFormatCurrency(_ amtVal: AgVal, decimals: AgVal) -> String {
        let d = Swift.max(0, Swift.min(6, decimals.intVal))
        return String(format: "$%.*f", d, amtVal.doubleVal)
    }

    private static func _agRubberBandClamp(_ val: AgVal, _ minV: AgVal, _ maxV: AgVal, _ dim: AgVal) -> AgVal {
        let x = val.doubleVal, lo = minV.doubleVal, hi = maxV.doubleVal, d = Swift.max(1.0, dim.doubleVal)
        if x < lo {
            let diff = lo - x
            return .num(lo - (1.0 - (1.0 / ((diff * 0.55 / d) + 1.0))) * d)
        }
        if x > hi {
            let diff = x - hi
            return .num(hi + (1.0 - (1.0 / ((diff * 0.55 / d) + 1.0))) * d)
        }
        return .num(x)
    }

    private static func _agInterpolate(_ val: AgVal, _ inRange: AgVal, _ outRange: AgVal) -> AgVal {
        let ins = inRange.agItems
        let outs = outRange.agItems
        guard ins.count >= 2, outs.count >= 2 else { return outs.first ?? val }
        let x = val.doubleVal
        var seg = 0
        for i in 0..<(Swift.min(ins.count, outs.count) - 1) {
            seg = i
            if x <= ins[i + 1].doubleVal { break }
        }
        let x0 = ins[seg].doubleVal, x1 = ins[seg + 1].doubleVal
        let t = (x1 == x0) ? 0.0 : Swift.min(1.0, Swift.max(0.0, (x - x0) / (x1 - x0)))
        let o0 = outs[seg], o1 = outs[seg + 1]
        if case .str(let s0) = o0, s0.hasSuffix("%") {
            let y0 = o0.doubleVal, y1 = o1.doubleVal
            return .str(String(format: "%.2f%%", y0 + (y1 - y0) * t))
        }
        let y0 = o0.doubleVal, y1 = o1.doubleVal
        return .num(y0 + (y1 - y0) * t)
    }

    private static func buildSmoothPath(_ pointsVal: AgVal) -> AgVal {
        let pts = pointsVal.agItems
        if pts.isEmpty { return .str("") }
        if pts.count == 1 { return .str("M \(pts[0]["x"].doubleVal) \(pts[0]["y"].doubleVal)") }
        if pts.count == 2 {
            return .str("M \(pts[0]["x"].doubleVal) \(pts[0]["y"].doubleVal) L \(pts[1]["x"].doubleVal) \(pts[1]["y"].doubleVal)")
        }
        let n = pts.count
        var xs = [Double](repeating: 0, count: n)
        var ys = [Double](repeating: 0, count: n)
        for i in 0..<n { xs[i] = pts[i]["x"].doubleVal; ys[i] = pts[i]["y"].doubleVal }

        var dx = [Double](repeating: 0, count: n - 1)
        var dy = [Double](repeating: 0, count: n - 1)
        var m = [Double](repeating: 0, count: n - 1)
        for i in 0..<(n - 1) {
            dx[i] = xs[i + 1] - xs[i]
            dy[i] = ys[i + 1] - ys[i]
            m[i] = dx[i] != 0 ? (dy[i] / dx[i]) : 0
        }

        var tangents = [Double](repeating: 0, count: n)
        tangents[0] = m[0]
        tangents[n - 1] = m[n - 2]
        for i in 1..<(n - 1) {
            tangents[i] = (m[i - 1] * m[i] <= 0) ? 0 : ((m[i - 1] + m[i]) / 2.0)
        }
        for i in 0..<(n - 1) {
            if Swift.abs(m[i]) < 1e-6 {
                tangents[i] = 0
                tangents[i + 1] = 0
            } else {
                let a = tangents[i] / m[i]
                let b = tangents[i + 1] / m[i]
                let h = Foundation.hypot(a, b)
                if h > 3.0 {
                    let t = 3.0 / h
                    tangents[i] = t * a * m[i]
                    tangents[i + 1] = t * b * m[i]
                }
            }
        }

        var d = String(format: "M %.2f %.2f", xs[0], ys[0])
        for i in 0..<(n - 1) {
            let seg = dx[i] / 3.0
            let cp1x = xs[i] + seg
            let cp1y = ys[i] + tangents[i] * seg
            let cp2x = xs[i + 1] - seg
            let cp2y = ys[i + 1] - tangents[i + 1] * seg
            d += String(format: " C %.2f %.2f, %.2f %.2f, %.2f %.2f", cp1x, cp1y, cp2x, cp2y, xs[i + 1], ys[i + 1])
        }
        return .str(d)
    }

    private static func _agTargetElement(_ sz: CGSize?) -> AgVal {
        let w = Double(Swift.max(1.0, sz?.width ?? 320.0))
        let h = Double(Swift.max(1.0, sz?.height ?? 186.0))
        let rect: AgVal = .dict([
        "left": .num(0),
        "top": .num(0),
        "width": .num(w),
        "height": .num(h),
        "right": .num(w),
        "bottom": .num(h),
        "x": .num(0),
        "y": .num(0)
        ])
        return .dict([
        "clientWidth": .num(w),
        "clientHeight": .num(h),
        "offsetWidth": .num(w),
        "offsetHeight": .num(h),
        "scrollWidth": .num(w),
        "scrollHeight": .num(h),
        "scrollLeft": .num(0),
        "scrollTop": .num(0),
        "offsetLeft": .num(0),
        "offsetTop": .num(0),
        "dataset": .dict([:]),
        "style": .dict([:]),
        "getBoundingClientRect": AgVal.makeFn { _ in rect },
        "setPointerCapture": AgVal.noopFn,
        "releasePointerCapture": AgVal.noopFn,
        "hasPointerCapture": AgVal.makeFn { _ in .bool(false) },
        "scrollTo": AgVal.noopFn,
        "scrollBy": AgVal.noopFn,
        "scrollIntoView": AgVal.noopFn,
        "closest": AgVal.makeFn { _ in .null },
        "contains": AgVal.makeFn { _ in .bool(false) },
        "matches": AgVal.makeFn { _ in .bool(false) },
        "querySelector": AgVal.makeFn { _ in .null },
        "querySelectorAll": AgVal.makeFn { _ in .arr([]) },
        "getAttribute": AgVal.makeFn { _ in .null },
        "setAttribute": AgVal.noopFn,
        "addEventListener": AgVal.noopFn,
        "removeEventListener": AgVal.noopFn,
        "focus": AgVal.noopFn,
        "blur": AgVal.noopFn,
        "select": AgVal.noopFn,
        "click": AgVal.noopFn,
        "setSelectionRange": AgVal.noopFn
        ])
    }

    private static func _agMakePointerEvent(_ pt: CGPoint, size: CGSize?) -> AgVal {
        let el = _agTargetElement(size)
        return .dict([
        "clientX": .num(Double(pt.x)),
        "clientY": .num(Double(pt.y)),
        "pageX": .num(Double(pt.x)),
        "pageY": .num(Double(pt.y)),
        "offsetX": .num(Double(pt.x)),
        "offsetY": .num(Double(pt.y)),
        "pointerId": .num(1),
        "button": .num(0),
        "buttons": .num(1),
        "currentTarget": el,
        "target": el,
        "preventDefault": AgVal.noopFn,
        "stopPropagation": AgVal.noopFn
        ])
    }

    private static func _agMakeKeyEvent(_ press: KeyPress) -> AgVal {
        let keyName: String
        switch press.key {
        case .leftArrow: keyName = "ArrowLeft"
        case .rightArrow: keyName = "ArrowRight"
        case .upArrow: keyName = "ArrowUp"
        case .downArrow: keyName = "ArrowDown"
        case .home: keyName = "Home"
        case .end: keyName = "End"
        case .escape: keyName = "Escape"
        case .return: keyName = "Enter"
        case .space: keyName = " "
        case .delete: keyName = "Backspace"
        case .tab: keyName = "Tab"
        default: keyName = press.characters
        }
        return .dict([
        "key": .str(keyName),
        "code": .str(keyName),
        "preventDefault": AgVal.noopFn,
        "stopPropagation": AgVal.noopFn
        ])
    }

    @ViewBuilder
    private static func _agRenderVal(_ v: AgVal) -> some View {
        switch v {
        case .null, .bool, .fn:
            EmptyView()
        case .view(_, let build):
            build()
        case .dict(let d):
            if let ic = d["__agIcon"]?.strVal, !ic.isEmpty {
                AgLucideIcon(paths: _agIcons[ic] ?? [], size: 14, color: AgentUI.ColorToken.fgMuted)
            } else {
                EmptyView()
            }
        default:
            Text(v.strVal)
        }
    }

    private static func _agRenderDynamicTag(_ tagVal: AgVal, props: AgVal, size: CGFloat, color: Color, iconMap: [String: [String]]) -> AnyView {
        if case .view(_, let b) = tagVal { return b() }
        if case .dict(let d) = tagVal, let ic = d["__agIcon"]?.strVal {
            return AnyView(AgLucideIcon(paths: iconMap[ic] ?? [], size: size, color: color))
        }
        if case .fn(_, let f) = tagVal {
            let res = f([props])
            if case .view(_, let b) = res { return b() }
        }
        return AnyView(EmptyView())
    }

    private static func _agColorFromVal(_ v: AgVal, fallback: Color) -> Color {
        let s = v.strVal.trimmingCharacters(in: .whitespacesAndNewlines)
        if s.isEmpty || s == "none" || s == "transparent" { return .clear }
        if s == "currentColor" { return AgentUI.ColorToken.fg }
        if s.contains("--surface-subtle") || s.contains("--chart-tile") { return AgentUI.ColorToken.surfaceSubtle }
        if s.contains("--surface-muted") { return AgentUI.ColorToken.surfaceMuted }
        if s.contains("--surface-hover") { return AgentUI.ColorToken.surfaceHover }
        if s.contains("--surface") { return AgentUI.ColorToken.surface }
        if s.contains("--fg-strong") { return AgentUI.ColorToken.fgStrong }
        if s.contains("--fg-muted") { return AgentUI.ColorToken.fgMuted }
        if s.contains("--fg-subtle") { return AgentUI.ColorToken.fgSubtle }
        if s.contains("--fg") { return AgentUI.ColorToken.fg }
        if s.contains("--hairline-strong") || s.contains("--chart-axis-zero") { return AgentUI.ColorToken.hairlineStrong }
        if s.contains("--hairline") || s.contains("--chart-grid") { return AgentUI.ColorToken.hairline }
        if s.contains("--chart-magenta") { return Color(.sRGB, red: 0.86, green: 0.15, blue: 0.48, opacity: 1.0) }
        if s.contains("--chart-violet") || s.contains("--accent-violet") { return AgentUI.ColorToken.violet }
        if s.contains("--chart-slate-line") { return Color(.sRGB, red: 0.28, green: 0.33, blue: 0.42, opacity: 1.0) }
        if s.contains("--chart-blue") || s.contains("--accent-sky") { return AgentUI.ColorToken.blue }
        if s.contains("--accent-emerald") { return AgentUI.ColorToken.green }
        if s.contains("--accent-amber") { return AgentUI.ColorToken.amber }
        if s.contains("--accent-rose") { return AgentUI.ColorToken.red }
        if s == "white" { return .white }
        if s == "black" { return .black }
        if s.hasPrefix("#") {
            let hex = String(s.dropFirst())
            let full: String
            if hex.count == 3 {
                full = hex.map { "\($0)\($0)" }.joined()
            } else {
                full = hex
            }
            if let val = UInt64(full.prefix(6), radix: 16) {
                let r = Double((val >> 16) & 0xFF) / 255.0
                let g = Double((val >> 8) & 0xFF) / 255.0
                let b = Double(val & 0xFF) / 255.0
                var a = 1.0
                if full.count >= 8, let av = UInt64(full.dropFirst(6).prefix(2), radix: 16) {
                    a = Double(av) / 255.0
                }
                return Color(.sRGB, red: r, green: g, blue: b, opacity: a)
            }
        }
        if s.hasPrefix("rgb") {
            let nums = s.components(separatedBy: CharacterSet(charactersIn: "0123456789.").inverted).compactMap { Double($0) }
            if nums.count >= 3 {
                let a = nums.count >= 4 ? nums[3] : 1.0
                return Color(.sRGB, red: nums[0] / 255.0, green: nums[1] / 255.0, blue: nums[2] / 255.0, opacity: a)
            }
        }
        return fallback
    }

    @ViewBuilder
    private static func _agBackgroundView(_ val: AgVal, cornerRadius: CGFloat) -> some View {
        let s = val.strVal.trimmingCharacters(in: .whitespacesAndNewlines)
        let lower = s.lowercased()
        if lower.hasPrefix("radial-gradient(") {
            let g = _agParseRadialBg(s)
            GeometryReader { geo in
                RadialGradient(
                colors: g.colors,
                center: UnitPoint(
                x: g.xIsPx ? (g.cx / Swift.max(1, geo.size.width)) : (g.cx / 100.0),
                y: g.yIsPx ? (g.cy / Swift.max(1, geo.size.height)) : (g.cy / 100.0)
                ),
                startRadius: 0,
                endRadius: g.radius > 0 ? g.radius : Swift.max(geo.size.width, geo.size.height) * 0.65
                )
            }
            .clipShape(RoundedRectangle(cornerRadius: cornerRadius, style: .continuous))
        } else if lower.hasPrefix("linear-gradient(") {
            let g = _agParseLinearBg(s)
            LinearGradient(colors: g.colors, startPoint: g.start, endPoint: g.end)
            .clipShape(RoundedRectangle(cornerRadius: cornerRadius, style: .continuous))
        } else {
            RoundedRectangle(cornerRadius: cornerRadius, style: .continuous)
            .fill(_agColorFromVal(val, fallback: Color.clear))
        }
    }

    private static func _agSplitGradientArgs(_ inner: String) -> [String] {
        var out: [String] = []
        var cur = ""
        var depth = 0
        for ch in inner {
            if ch == "(" { depth += 1; cur.append(ch) }
            else if ch == ")" { depth = Swift.max(0, depth - 1); cur.append(ch) }
            else if ch == "," && depth == 0 {
                out.append(cur.trimmingCharacters(in: .whitespacesAndNewlines))
                cur = ""
            } else {
                cur.append(ch)
            }
        }
        let tail = cur.trimmingCharacters(in: .whitespacesAndNewlines)
        if !tail.isEmpty { out.append(tail) }
        return out
    }

    private static func _agExtractStopColor(_ raw: String) -> Color {
        let t = raw.trimmingCharacters(in: .whitespacesAndNewlines)
        if let closeParen = t.lastIndex(of: ")") {
            let head = String(t[...closeParen])
            return _agColorFromVal(AgVal.(head), fallback: .clear)
        }
        let firstTok = t.split(whereSeparator: { $0.isWhitespace }).first.map(String.init) ?? t
        return _agColorFromVal(AgVal.(firstTok), fallback: .clear)
    }

    private static func _agParseRadialBg(_ css: String) -> (cx: CGFloat, cy: CGFloat, xIsPx: Bool, yIsPx: Bool, radius: CGFloat, colors: [Color]) {
        let inner = String(css.dropFirst(16).dropLast())
        let args = _agSplitGradientArgs(inner)
        var cx: CGFloat = 50, cy: CGFloat = 50, radius: CGFloat = 0
        var xIsPx = false, yIsPx = false
        var stopStart = 0
        if let first = args.first, first.lowercased().contains("at ") || first.lowercased().contains("circle") {
            stopStart = 1
            let lowerFirst = first.lowercased()
            if let atRange = lowerFirst.range(of: " at ") {
                let head = lowerFirst[..<atRange.lowerBound]
                for tok in head.split(whereSeparator: { $0.isWhitespace }) {
                    if tok.hasSuffix("px"), let v = Double(tok.dropLast(2)) { radius = CGFloat(v) }
                }
                let coords = lowerFirst[atRange.upperBound...].split(whereSeparator: { $0.isWhitespace })
                if coords.count >= 1 {
                    let c0 = String(coords[0])
                    if c0.hasSuffix("px"), let v = Double(c0.dropLast(2)) { cx = CGFloat(v); xIsPx = true }
                    else if let v = Double(c0.replacingOccurrences(of: "%", with: "")) { cx = CGFloat(v) }
                }
                if coords.count >= 2 {
                    let c1 = String(coords[1])
                    if c1.hasSuffix("px"), let v = Double(c1.dropLast(2)) { cy = CGFloat(v); yIsPx = true }
                    else if let v = Double(c1.replacingOccurrences(of: "%", with: "")) { cy = CGFloat(v) }
                }
            }
        }
        var cols = args.dropFirst(stopStart).map { _agExtractStopColor($0) }
        if cols.isEmpty { cols = [.clear, .clear] }
        else if cols.count == 1 { cols.append(.clear) }
        return (cx, cy, xIsPx, yIsPx, radius, cols)
    }

    private static func _agParseLinearBg(_ css: String) -> (start: UnitPoint, end: UnitPoint, colors: [Color]) {
        let inner = String(css.dropFirst(16).dropLast())
        let args = _agSplitGradientArgs(inner)
        var start: UnitPoint = .top, end: UnitPoint = .bottom
        var stopStart = 0
        if let first = args.first?.lowercased() {
            if first.hasPrefix("to ") || first.hasSuffix("deg") {
                stopStart = 1
                if first.contains("right") { start = .leading; end = .trailing }
                else if first.contains("left") { start = .trailing; end = .leading }
                else if first.contains("top") { start = .bottom; end = .top }
                else if first == "90deg" { start = .leading; end = .trailing }
                else if first == "270deg" || first == "-90deg" { start = .trailing; end = .leading }
            }
        }
        var cols = args.dropFirst(stopStart).map { _agExtractStopColor($0) }
        if cols.isEmpty { cols = [.clear, .clear] }
        else if cols.count == 1 { cols.append(.clear) }
        return (start, end, cols)
    }

    @ViewBuilder
    private static func _agCssMaskView(_ css: String) -> some View {
        let lower = css.lowercased()
        if lower.contains("radial-gradient") {
            let p = _agParseRadialIris(lower)
            AgInvertedIrisShape(cxPct: p.cx, cyPct: p.cy, radiusVal: p.r, isPct: p.isPct)
            .fill(style: FillStyle(eoFill: true))
            .blur(radius: 7)
        } else if lower.contains("linear-gradient") {
            if lower.contains("to right") {
                LinearGradient(colors: [.black, .clear], startPoint: .leading, endPoint: .trailing)
            } else if lower.contains("to left") {
                LinearGradient(colors: [.black, .clear], startPoint: .trailing, endPoint: .leading)
            } else if lower.contains("to top") {
                LinearGradient(colors: [.black, .clear], startPoint: .bottom, endPoint: .top)
            } else {
                LinearGradient(colors: [.black, .clear], startPoint: .top, endPoint: .bottom)
            }
        } else {
            Rectangle()
        }
    }

    private static func _agParseRadialIris(_ s: String) -> (cx: CGFloat, cy: CGFloat, r: CGFloat, isPct: Bool) {
        var cx: CGFloat = 50
        var cy: CGFloat = 50
        var r: CGFloat = 56
        var isPct = false

        if let atRange = s.range(of: " at ") {
            let beforeAt = String(s[..<atRange.lowerBound])
            if let circleRange = beforeAt.range(of: "circle") {
                let rPart = beforeAt[circleRange.upperBound...].trimmingCharacters(in: .whitespaces)
                if rPart.hasSuffix("px"), let v = Double(rPart.dropLast(2).trimmingCharacters(in: .whitespaces)) {
                    r = CGFloat(v)
                } else if rPart.hasSuffix("%"), let v = Double(rPart.dropLast().trimmingCharacters(in: .whitespaces)) {
                    r = CGFloat(v); isPct = true
                }
            }
            let afterAt = String(s[atRange.upperBound...])
            let head = afterAt.components(separatedBy: ",").first ?? ""
            let toks = head.split(whereSeparator: { $0.isWhitespace })
            if toks.count >= 2 {
                let tx = String(toks[0]).replacingOccurrences(of: "%", with: "").replacingOccurrences(of: "px", with: "")
                let ty = String(toks[1]).replacingOccurrences(of: "%", with: "").replacingOccurrences(of: "px", with: "")
                if let vx = Double(tx) { cx = CGFloat(vx) }
                if let vy = Double(ty) { cy = CGFloat(vy) }
            }
            if !beforeAt.contains("px"), let transRange = afterAt.range(of: "transparent ") {
                let tail = afterAt[transRange.upperBound...]
                let pctTok = tail.prefix { $0.isNumber || $0 == "." || $0 == "-" }
                if let vp = Double(pctTok) { r = CGFloat(Swift.max(8, vp)); isPct = true }
            }
        }
        return (cx, cy, r, isPct)
    }

    private static func _agKeyframeScalar(_ v: AgVal) -> CGFloat {
        if case .arr(let a) = v { return a.last?.cgFloat ?? 1.0 }
        return v.cgFloat
    }

    private static func _agKeyframeOffset(_ v: AgVal) -> CGFloat {
        if case .arr(let a) = v { return a.last?.cgFloat ?? 0.0 }
        return v.cgFloat
    }

    private static func _agResolveCoord(_ v: AgVal, span: CGFloat) -> CGFloat {
        if case .str(let s) = v { return _agEvalCssDim(s, span: span) }
        return v.cgFloat
    }

    private static func _agResolveBarWidth(_ v: AgVal, total: CGFloat) -> CGFloat {
        if case .str(let s) = v {
            let t = s.trimmingCharacters(in: .whitespaces)
            if t.hasSuffix("%"), let p = Double(t.dropLast()) {
                return total * CGFloat(Swift.min(1.0, Swift.max(0.0, p / 100.0)))
            }
            if t.hasSuffix("px"), let px = Double(t.dropLast(2)) {
                return CGFloat(Swift.max(0.0, px))
            }
        }
        return Swift.max(0.0, v.cgFloat)
    }

    // MARK: SVG Canvas Helpers

    private static func _agParseViewBox(_ vb: String, fallbackW: CGFloat, fallbackH: CGFloat) -> AgViewBox {
        let nums = vb.split(whereSeparator: { $0.isWhitespace || $0 == "," }).compactMap { Double($0) }
        if nums.count >= 4 {
            return AgViewBox(minX: CGFloat(nums[0]), minY: CGFloat(nums[1]), w: CGFloat(Swift.max(1, nums[2])), h: CGFloat(Swift.max(1, nums[3])))
        }
        return AgViewBox(minX: 0, minY: 0, w: fallbackW > 0 ? fallbackW : 24, h: fallbackH > 0 ? fallbackH : 24)
    }

    private static func _agSvgAspect(_ vb: String, w: CGFloat, h: CGFloat) -> CGFloat {
        let parsed = _agParseViewBox(vb, fallbackW: w, fallbackH: h)
        return Swift.max(0.1, parsed.w / Swift.max(1.0, parsed.h))
    }

    private static func _agResolveSvgColor(_ colVal: AgVal, opacity: AgVal) -> Color {
        _agColorFromVal(colVal, fallback: AgentUI.ColorToken.fg).opacity(opacity.isNull ? 1.0 : opacity.doubleVal)
    }

    private static func _agApplySvgTransform(_ ctx: inout GraphicsContext, _ tStr: String, sx: CGFloat, sy: CGFloat) {
        let s = tStr.trimmingCharacters(in: .whitespaces)
        if let trRange = s.range(of: "translate("), let end = s[trRange.upperBound...].firstIndex(of: ")") {
            let nums = s[trRange.upperBound..<end].split(whereSeparator: { $0 == "," || $0.isWhitespace }).compactMap { Double($0) }
            let tx = nums.count >= 1 ? CGFloat(nums[0]) * sx : 0
            let ty = nums.count >= 2 ? CGFloat(nums[1]) * sy : 0
            ctx.translateBy(x: tx, y: ty)
        }
        if let rotRange = s.range(of: "rotate("), let end = s[rotRange.upperBound...].firstIndex(of: ")") {
            let nums = s[rotRange.upperBound..<end].split(whereSeparator: { $0 == "," || $0.isWhitespace }).compactMap { Double($0) }
            if let deg = nums.first {
                if nums.count >= 3 {
                    let cx = CGFloat(nums[1]) * sx, cy = CGFloat(nums[2]) * sy
                    ctx.translateBy(x: cx, y: cy)
                    ctx.rotate(by: .degrees(deg))
                    ctx.translateBy(x: -cx, y: -cy)
                } else {
                    ctx.rotate(by: .degrees(deg))
                }
            }
        }
    }

    private static func _agLinePath(_ x1: AgVal, _ y1: AgVal, _ x2: AgVal, _ y2: AgVal, _ vb: AgViewBox, _ sx: CGFloat, _ sy: CGFloat) -> Path {
        var p = Path()
        p.move(to: CGPoint(x: (x1.cgFloat - vb.minX) * sx, y: (y1.cgFloat - vb.minY) * sy))
        p.addLine(to: CGPoint(x: (x2.cgFloat - vb.minX) * sx, y: (y2.cgFloat - vb.minY) * sy))
        return p
    }

    private static func _agEllipsePath(_ cx: AgVal, _ cy: AgVal, _ rx: AgVal, _ ry: AgVal, _ vb: AgViewBox, _ sx: CGFloat, _ sy: CGFloat) -> Path {
        let px = (cx.cgFloat - vb.minX) * sx
        let py = (cy.cgFloat - vb.minY) * sy
        let prx = Swift.max(0, rx.cgFloat * sx)
        let pry = Swift.max(0, ry.cgFloat * sy)
        return Path(ellipseIn: CGRect(x: px - prx, y: py - pry, width: prx * 2, height: pry * 2))
    }

    private static func _agRectPath(_ x: AgVal, _ y: AgVal, _ w: AgVal, _ h: AgVal, _ rx: AgVal, _ vb: AgViewBox, _ sx: CGFloat, _ sy: CGFloat) -> Path {
        let rect = CGRect(
        x: (x.cgFloat - vb.minX) * sx,
        y: (y.cgFloat - vb.minY) * sy,
        width: Swift.max(0, w.cgFloat * sx),
        height: Swift.max(0, h.cgFloat * sy)
        )
        let cr = Swift.max(0, rx.cgFloat * Swift.min(sx, sy))
        return cr > 0 ? Path(roundedRect: rect, cornerRadius: cr) : Path(rect)
    }

    private static func _agPolyPath(_ pts: String, closed: Bool, _ vb: AgViewBox, _ sx: CGFloat, _ sy: CGFloat) -> Path {
        var p = Path()
        let nums = pts.split(whereSeparator: { $0.isWhitespace || $0 == "," }).compactMap { Double($0) }
        guard nums.count >= 4 else { return p }
        p.move(to: CGPoint(x: (CGFloat(nums[0]) - vb.minX) * sx, y: (CGFloat(nums[1]) - vb.minY) * sy))
        var i = 2
        while i + 1 < nums.count {
            p.addLine(to: CGPoint(x: (CGFloat(nums[i]) - vb.minX) * sx, y: (CGFloat(nums[i + 1]) - vb.minY) * sy))
            i += 2
        }
        if closed { p.closeSubpath() }
        return p
    }

    private static func _agDrawSvgShape(_ ctx: inout GraphicsContext, path: Path, size: CGSize, fill: AgVal, fillOp: AgVal, stroke: AgVal, strokeOp: AgVal, strokeW: AgVal, dash: AgVal, dashOff: AgVal, cap: AgVal, opacity: AgVal, grads: [String: AgSvgFill]) {
        var sub = ctx
        if !opacity.isNull { sub.opacity *= opacity.doubleVal }

        let fillStr = fill.strVal.trimmingCharacters(in: .whitespaces)
        if !fillStr.isEmpty && fillStr != "none" && fillStr != "transparent" {
            if fillStr.hasPrefix("url(#"), let end = fillStr.firstIndex(of: ")") {
                let gid = String(fillStr[fillStr.index(fillStr.startIndex, offsetBy: 5)..<end])
                if let g = grads[gid] {
                    let grad = Gradient(colors: g.colors)
                    if g.isRadial {
                        sub.fill(path, with: .radialGradient(grad, center: CGPoint(x: size.width * 0.5, y: size.height * 0.5), startRadius: 0, endRadius: Swift.max(size.width, size.height) * 0.6))
                    } else {
                        sub.fill(path, with: .linearGradient(grad, startPoint: CGPoint(x: g.x1 * size.width, y: g.y1 * size.height), endPoint: CGPoint(x: g.x2 * size.width, y: g.y2 * size.height)))
                    }
                }
            } else {
                let fc = _agResolveSvgColor(fill, opacity: fillOp)
                sub.fill(path, with: .color(fc))
            }
        }

        let strokeStr = stroke.strVal.trimmingCharacters(in: .whitespaces)
        if !strokeStr.isEmpty && strokeStr != "none" && strokeStr != "transparent" {
            let sc = _agResolveSvgColor(stroke, opacity: strokeOp)
            let lw = Swift.max(0.5, strokeW.cgFloat)
            let dashes = dash.strVal.split(whereSeparator: { $0.isWhitespace || $0 == "," }).compactMap { Double($0) }.map { CGFloat($0) }
            let cgCap: CGLineCap = cap.strVal == "butt" ? .butt : (cap.strVal == "square" ? .square : .round)
            let style = StrokeStyle(lineWidth: lw, lineCap: cgCap, lineJoin: .round, dash: dashes, dashPhase: dashOff.cgFloat)
            sub.stroke(path, with: .color(sc), style: style)
        }
    }

    private static func _agDrawSvgText(_ ctx: inout GraphicsContext, text: String, x: AgVal, y: AgVal, fontSize: AgVal, anchor: AgVal, fill: AgVal, opacity: AgVal, vb: AgViewBox, sx: CGFloat, sy: CGFloat) {
        guard !text.isEmpty else { return }
        var sub = ctx
        if !opacity.isNull { sub.opacity *= opacity.doubleVal }
        let col = _agResolveSvgColor(fill, opacity: .num(1))
        let fs = Swift.max(8, fontSize.cgFloat * Swift.min(sx, sy))
        let resolved = sub.resolve(Text(text).font(.system(size: fs)).foregroundStyle(col))
        let pt = CGPoint(x: (x.cgFloat - vb.minX) * sx, y: (y.cgFloat - vb.minY) * sy)
        let unitAnchor: UnitPoint
        switch anchor.strVal {
        case "end": unitAnchor = UnitPoint(x: 1.0, y: 0.75)
        case "middle": unitAnchor = UnitPoint(x: 0.5, y: 0.75)
        default: unitAnchor = UnitPoint(x: 0.0, y: 0.75)
        }
        sub.draw(resolved, at: pt, anchor: unitAnchor)
    }
}

#Preview {
    ScrollView {
        AnimatedBarChartView()
        .padding(20)
    }
    .background(AgentUI.ColorToken.canvas)
}

// MARK: - AST Runtime Value & Visual Primitives

private final class AgRefBox: @unchecked Sendable {
    var current: AgVal
    init(_ initial: AgVal = .null) { self.current = initial }
}

private final class AgMotionListeners: @unchecked Sendable {
    private var nextId: Int = 1
    private var callbacks: [Int: ([AgVal]) -> AgVal] = [:]

    func subscribe(_ cb: AgVal) -> AgVal {
        guard case .fn(_, let f) = cb else { return AgVal.noopFn }
        let id = nextId
        nextId += 1
        callbacks[id] = f
        return AgVal.makeFn { [weak self] _ in
            self?.callbacks.removeValue(forKey: id)
            return .null
        }
    }

    func notify(_ v: AgVal) {
        let list = Array(callbacks.values)
        for f in list { _ = f([v]) }
    }

    func clear() {
        callbacks.removeAll()
    }
}

private final class AgTimerBag: @unchecked Sendable {
    private var nextId: Int = 1
    private var tasks: [Int: Task<Void, Never>] = [:]

    func setTimeout(_ ms: Double, _ fn: @escaping @MainActor () -> Void) -> AgVal {
        let id = nextId
        nextId += 1
        let ns = UInt64(Swift.max(1.0, ms) * 1_000_000.0)
        tasks[id] = Task { @MainActor [weak self] in
            try? await Task.sleep(nanoseconds: ns)
            guard !Task.isCancelled else { return }
            self?.tasks.removeValue(forKey: id)
            withAnimation(AgentUI.Motion.snappy) { fn() }
        }
        return .num(Double(id))
    }

    func setInterval(_ ms: Double, _ fn: @escaping @MainActor () -> Void) -> AgVal {
        let id = nextId
        nextId += 1
        let ns = UInt64(Swift.max(16.0, ms) * 1_000_000.0)
        tasks[id] = Task { @MainActor in
            while !Task.isCancelled {
                try? await Task.sleep(nanoseconds: ns)
                guard !Task.isCancelled else { break }
                withAnimation(AgentUI.Motion.snappy) { fn() }
            }
        }
        return .num(Double(id))
    }

    func afterAnimate(opts: AgVal) -> AgVal {
        let durSec = opts["duration"].doubleVal
        let ms = durSec > 0 ? (durSec * 1000.0) : 280.0
        var cancelled = false
        var pending: [AgVal] = []
        let onComplete = opts["onComplete"]
        if case .fn = onComplete { pending.append(onComplete) }
        let tid = setTimeout(ms) {
            guard !cancelled else { return }
            let list = pending
            pending.removeAll()
            for cb in list { _ = cb.call([]) }
        }
        let stopFn = AgVal.makeFn { [weak self] _ in
            cancelled = true
            pending.removeAll()
            self?.clear(tid)
            return .null
        }
        return .dict([
        "stop": stopFn,
        "cancel": stopFn,
        "then": AgVal.makeFn { args in
            if let cb = args.first, case .fn = cb, !cancelled {
                pending.append(cb)
            }
            return .dict(["stop": stopFn, "cancel": stopFn, "then": AgVal.noopFn])
        }
        ])
    }

    func clear(_ idVal: AgVal) {
        let id = idVal.intVal
        tasks[id]?.cancel()
        tasks.removeValue(forKey: id)
    }

    func cancelAll() {
        for t in tasks.values { t.cancel() }
        tasks.removeAll()
    }
}

private final class AgSetBox: Equatable, Hashable, @unchecked Sendable {
    var items: [AgVal]
    init(_ items: [AgVal] = []) {
        var unique: [AgVal] = []
        for x in items where !unique.contains(x) { unique.append(x) }
        self.items = unique
    }
    static func == (lhs: AgSetBox, rhs: AgSetBox) -> Bool { lhs.items == rhs.items }
    func hash(into hasher: inout Hasher) { hasher.combine(items) }
}

private final class AgMapBox: Equatable, Hashable, @unchecked Sendable {
    var entries: [(AgVal, AgVal)]
    init(_ entries: [(AgVal, AgVal)] = []) { self.entries = entries }
    static func == (lhs: AgMapBox, rhs: AgMapBox) -> Bool {
        guard lhs.entries.count == rhs.entries.count else { return false }
        for i in 0..<lhs.entries.count {
            if lhs.entries[i].0 != rhs.entries[i].0 || lhs.entries[i].1 != rhs.entries[i].1 { return false }
        }
        return true
    }
    func hash(into hasher: inout Hasher) {
        hasher.combine(entries.count)
        for (k, v) in entries { hasher.combine(k); hasher.combine(v) }
    }
}

private enum AgArrPart {
case single(AgVal)
case spread(AgVal)
}

private enum AgDictPart {
case pair(AgVal, AgVal)
case spread(AgVal)
}

private final class _AgIdGen: @unchecked Sendable {
    static var counter: Int = 1
    static func next() -> Int {
        counter &+= 1
        return counter
    }
}

private enum AgVal: Equatable, Hashable, ExpressibleByNilLiteral, ExpressibleByBooleanLiteral, ExpressibleByIntegerLiteral, ExpressibleByFloatLiteral, ExpressibleByStringLiteral, ExpressibleByArrayLiteral, ExpressibleByDictionaryLiteral, CustomStringConvertible {
case null
case bool(Bool)
case num(Double)
case str(String)
case arr([AgVal])
case dict([String: AgVal])
case set(AgSetBox)
case map(AgMapBox)
case fn(Int, ([AgVal]) -> AgVal)
case view(Int, () -> AnyView)

    init(nilLiteral: ()) { self = .null }
    init(booleanLiteral value: Bool) { self = .bool(value) }
    init(integerLiteral value: Int) { self = .num(Double(value)) }
    init(floatLiteral value: Double) { self = .num(value) }
    init(stringLiteral value: String) { self = .str(value) }
    init(arrayLiteral elements: AgVal...) { self = .arr(elements) }
    init(dictionaryLiteral elements: (String, AgVal)...) {
        var d: [String: AgVal] = [:]
        for (k, v) in elements { d[k] = v }
        self = .dict(d)
    }

    static func makeFn(_ f: @escaping ([AgVal]) -> AgVal) -> AgVal { .fn(_AgIdGen.next(), f) }
    static func makeView(_ b: @escaping () -> AnyView) -> AgVal { .view(_AgIdGen.next(), b) }
    static var noopFn: AgVal { .fn(0, { _ in .null }) }

    static func == (lhs: AgVal, rhs: AgVal) -> Bool {
        switch (lhs, rhs) {
        case (.null, .null): return true
        case (AgVal.(let a), .bool(let b)): return a == b
        case (AgVal.(let a), .num(let b)): return a == b
        case (AgVal.(let a), .str(let b)): return a == b
        case (AgVal.(let a), .arr(let b)): return a == b
        case (AgVal.(let a), .dict(let b)): return a == b
        case (.set(let a), .set(let b)): return a == b
        case (.map(let a), .map(let b)): return a == b
        case (.fn(let a, _), .fn(let b, _)): return a == b
        case (.view(let a, _), .view(let b, _)): return a == b
        default: return false
        }
    }

    func hash(into hasher: inout Hasher) {
        switch self {
        case .null: hasher.combine(0)
        case .bool(let b): hasher.combine(1); hasher.combine(b)
        case .num(let d): hasher.combine(2); hasher.combine(d)
        case .str(let s): hasher.combine(3); hasher.combine(s)
        case .arr(let a): hasher.combine(4); hasher.combine(a)
        case .dict(let d): hasher.combine(5); hasher.combine(d)
        case .set(let s): hasher.combine(6); hasher.combine(s)
        case .map(let m): hasher.combine(7); hasher.combine(m)
        case .fn(let id, _): hasher.combine(8); hasher.combine(id)
        case .view(let id, _): hasher.combine(9); hasher.combine(id)
        }
    }

    var description: String { strVal }
    var isNull: Bool { if case .null = self { return true }; return false }
    var isNum: Bool { if case .num(let d) = self { return !d.isNaN && !d.isInfinite }; return false }

    var isTruthy: Bool {
        switch self {
        case .null: return false
        case .bool(let b): return b
        case .num(let d): return d != 0 && !d.isNaN
        case .str(let s): return !s.isEmpty
        default: return true
        }
    }

    var doubleVal: Double {
        switch self {
        case .num(let d): return (d.isNaN || d.isInfinite) ? 0 : d
        case .bool(let b): return b ? 1 : 0
        case .str(let s):
            let trimmed = s.trimmingCharacters(in: .whitespacesAndNewlines)
            if trimmed.hasSuffix("%"), let p = Double(trimmed.dropLast()) { return p }
            if trimmed.hasSuffix("px"), let p = Double(trimmed.dropLast(2)) { return p }
            return Double(trimmed) ?? 0
        default: return 0
        }
    }

    var intVal: Int { Int(doubleVal) }
    var cgFloat: CGFloat { CGFloat(doubleVal) }

    var strVal: String {
        switch self {
        case .null: return ""
        case .str(let s): return s
        case .bool(let b): return b ? "true" : "false"
        case .num(let d):
            if d.isNaN || d.isInfinite { return "0" }
            if d == d.rounded() && Swift.abs(d) < 1e15 { return String(Int64(d)) }
            return String(d)
        case .arr(let a): return a.map { $0.strVal }.joined(separator: ",")
        default: return ""
        }
    }

    var agItems: [AgVal] {
        switch self {
        case .arr(let a): return a
        case .set(let b): return b.items
        case .map(let b): return b.entries.map { .arr([$0.0, $0.1]) }
        default: return []
        }
    }

    subscript(_ key: String) -> AgVal {
        get {
            switch self {
            case .dict(let d): return d[key] ?? .null
            case .arr(let a):
                if key == "length" { return .num(Double(a.count)) }
                if let idx = Int(key), idx >= 0, idx < a.count { return a[idx] }
                return .null
            case .str(let s):
                if key == "length" { return .num(Double(s.count)) }
                if let idx = Int(key), idx >= 0, idx < s.count {
                    return .str(String(s[s.index(s.startIndex, offsetBy: idx)]))
                }
                return .null
            case .set(let b): return key == "size" ? .num(Double(b.items.count)) : .null
            case .map(let b): return key == "size" ? .num(Double(b.entries.count)) : .null
            default: return .null
            }
        }
        set {
            if case .dict(var d) = self {
                d[key] = newValue
                self = .dict(d)
            } else if case .null = self {
                self = .dict([key: newValue])
            }
        }
    }

    subscript(_ idx: Int) -> AgVal {
        get {
            switch self {
            case .arr(let a): return (idx >= 0 && idx < a.count) ? a[idx] : .null
            case .str(let s):
                guard idx >= 0 && idx < s.count else { return .null }
                return .str(String(s[s.index(s.startIndex, offsetBy: idx)]))
            case .dict(let d): return d[String(idx)] ?? .null
            default: return .null
            }
        }
        set {
            if case .arr(var a) = self {
                if idx >= 0 && idx < a.count { a[idx] = newValue; self = .arr(a) }
                else if idx == a.count { a.append(newValue); self = .arr(a) }
            } else if case .dict(var d) = self {
                d[String(idx)] = newValue
                self = .dict(d)
            }
        }
    }

    subscript(_ key: AgVal) -> AgVal {
        get {
            if case .num(let d) = key {
                if case .dict = self { return self[key.strVal] }
                return self[Int(d)]
            }
            return self[key.strVal]
        }
        set {
            if case .num(let d) = key {
                if case .dict = self { self[key.strVal] = newValue }
                else { self[Int(d)] = newValue }
            } else {
                self[key.strVal] = newValue
            }
        }
    }

    func call(_ args: [AgVal]) -> AgVal {
        if case .fn(_, let f) = self { return f(args) }
        return .null
    }

    func agAdd(_ rhs: AgVal) -> AgVal {
        if case .str = self { return .str(self.strVal + rhs.strVal) }
        if case .str = rhs { return .str(self.strVal + rhs.strVal) }
        return .num(self.doubleVal + rhs.doubleVal)
    }
    func agSub(_ rhs: AgVal) -> AgVal { .num(self.doubleVal - rhs.doubleVal) }
    func agMul(_ rhs: AgVal) -> AgVal { .num(self.doubleVal * rhs.doubleVal) }
    func agDiv(_ rhs: AgVal) -> AgVal {
        let d = rhs.doubleVal
        return d == 0 ? .num(0) : .num(self.doubleVal / d)
    }
    func agMod(_ rhs: AgVal) -> AgVal {
        let d = rhs.doubleVal
        return d == 0 ? .num(0) : .num(self.doubleVal.truncatingRemainder(dividingBy: d))
    }
    func agPow(_ rhs: AgVal) -> AgVal { .num(Foundation.pow(self.doubleVal, rhs.doubleVal)) }
    var agNeg: AgVal { .num(-self.doubleVal) }
    var agNot: AgVal { .bool(!self.isTruthy) }
    var agBitNot: AgVal { .num(Double(~Int32(truncatingIfNeeded: self.intVal))) }
    func agBitAnd(_ rhs: AgVal) -> AgVal { .num(Double(Int32(truncatingIfNeeded: intVal) & Int32(truncatingIfNeeded: rhs.intVal))) }
    func agBitOr(_ rhs: AgVal) -> AgVal { .num(Double(Int32(truncatingIfNeeded: intVal) | Int32(truncatingIfNeeded: rhs.intVal))) }
    func agBitXor(_ rhs: AgVal) -> AgVal { .num(Double(Int32(truncatingIfNeeded: intVal) ^ Int32(truncatingIfNeeded: rhs.intVal))) }
    func agShl(_ rhs: AgVal) -> AgVal { .num(Double(Int32(truncatingIfNeeded: intVal) << (Int32(truncatingIfNeeded: rhs.intVal) & 31))) }
    func agShr(_ rhs: AgVal) -> AgVal { .num(Double(Int32(truncatingIfNeeded: intVal) >> (Int32(truncatingIfNeeded: rhs.intVal) & 31))) }
    func agUShr(_ rhs: AgVal) -> AgVal { .num(Double(UInt32(truncatingIfNeeded: intVal) >> (UInt32(truncatingIfNeeded: rhs.intVal) & 31))) }

    func agEq(_ rhs: AgVal) -> Bool { self == rhs }
    func agLt(_ rhs: AgVal) -> Bool {
        if case .str(let a) = self, case .str(let b) = rhs { return a < b }
        return doubleVal < rhs.doubleVal
    }
    func agLte(_ rhs: AgVal) -> Bool { agEq(rhs) || agLt(rhs) }
    func agGt(_ rhs: AgVal) -> Bool {
        if case .str(let a) = self, case .str(let b) = rhs { return a > b }
        return doubleVal > rhs.doubleVal
    }
    func agGte(_ rhs: AgVal) -> Bool { agEq(rhs) || agGt(rhs) }

    func agAnd(_ rhs: @autoclosure () -> AgVal) -> AgVal { isTruthy ? rhs() : self }
    func agOr(_ rhs: @autoclosure () -> AgVal) -> AgVal { isTruthy ? self : rhs() }
    func agCoal(_ rhs: @autoclosure () -> AgVal) -> AgVal { isNull ? rhs() : self }

    func agIn(_ container: AgVal) -> AgVal {
        switch container {
        case .dict(let d): return .bool(d[self.strVal] != nil)
        case .arr(let a):
            let i = self.intVal
            return .bool(i >= 0 && i < a.count)
        case .set(let b): return .bool(b.items.contains(self))
        case .map(let b): return .bool(b.entries.contains { $0.0 == self })
        default: return .bool(false)
        }
    }

    var agTypeof: AgVal {
        switch self {
        case .null: return .str("undef\u{0069}ned")
        case .bool: return .str("boolean")
        case .num: return .str("number")
        case .str: return .str("string")
        case .fn: return .str("function")
        default: return .str("object")
        }
    }

    func agOmit(_ keys: [String]) -> AgVal {
        guard case .dict(var d) = self else { return .dict([:]) }
        for k in keys { d.removeValue(forKey: k) }
        return .dict(d)
    }

    mutating func agDeleteKey(_ k: AgVal) -> AgVal {
        if case .dict(var d) = self {
            d.removeValue(forKey: k.strVal)
            self = .dict(d)
        }
        return .bool(true)
    }

    func agSetProp(_ k: String, _ v: AgVal) -> AgVal { v }

    func agSlice(_ startVal: AgVal = .num(0), _ endVal: AgVal = .null) -> AgVal {
        switch self {
        case .arr(let a):
            let n = a.count
            var s = startVal.intVal
            if s < 0 { s = Swift.max(0, n + s) } else { s = Swift.min(n, s) }
            var e = endVal.isNull ? n : endVal.intVal
            if e < 0 { e = Swift.max(0, n + e) } else { e = Swift.min(n, e) }
            if e <= s { return .arr([]) }
            return .arr(Array(a[s..<e]))
        case .str(let str):
            let chars = Array(str)
            let n = chars.count
            var s = startVal.intVal
            if s < 0 { s = Swift.max(0, n + s) } else { s = Swift.min(n, s) }
            var e = endVal.isNull ? n : endVal.intVal
            if e < 0 { e = Swift.max(0, n + e) } else { e = Swift.min(n, e) }
            if e <= s { return .str("") }
            return .str(String(chars[s..<e]))
        default:
            return .arr([])
        }
    }

    func agReversed() -> AgVal { .arr(agItems.reversed()) }

    func agSorted(_ cmp: AgVal = .null) -> AgVal {
        let list = agItems
        if case .fn(_, let f) = cmp {
            return .arr(list.sorted { a, b in f([a, b]).doubleVal < 0 })
        }
        return .arr(list.sorted { $0.strVal < $1.strVal })
    }

    @discardableResult
    mutating func agMutate(_ method: String, _ args: [AgVal]) -> AgVal {
        var list = agItems
        switch method {
        case "push":
            list.append(contentsOf: args)
            self = .arr(list)
            return .num(Double(list.count))
        case "pop":
            let last = list.popLast() ?? .null
            self = .arr(list)
            return last
        case "shift":
            let first = list.isEmpty ? .null : list.removeFirst()
            self = .arr(list)
            return first
        case "unshift":
            list.insert(contentsOf: args, at: 0)
            self = .arr(list)
            return .num(Double(list.count))
        case "splice":
            let n = list.count
            var start = (args.first ?? .num(0)).intVal
            if start < 0 { start = Swift.max(0, n + start) } else { start = Swift.min(n, start) }
            let delCount = args.count > 1 ? Swift.max(0, Swift.min(n - start, args[1].intVal)) : (n - start)
            let removed = Array(list[start..<(start + delCount)])
            list.removeSubrange(start..<(start + delCount))
            if args.count > 2 {
                list.insert(contentsOf: args.dropFirst(2), at: start)
            }
            self = .arr(list)
            return .arr(removed)
        default:
            return self
        }
    }

    func agInvoke(_ method: String, _ args: [AgVal]) -> AgVal {
        if case .dict(let d) = self, let fnVal = d[method], case .fn(_, let f) = fnVal {
            return f(args)
        }
        let a0 = args.first ?? .null
        let a1 = args.count > 1 ? args[1] : .null

        // Set / Map methods
        if case .set(let box) = self {
            switch method {
            case "has": return .bool(box.items.contains(a0))
            case "add":
                if !box.items.contains(a0) { box.items.append(a0) }
                return .set(box)
            case "delete":
                if let idx = box.items.firstIndex(of: a0) { box.items.remove(at: idx); return .bool(true) }
                return .bool(false)
            case "clear": box.items.removeAll(); return .null
            case "forEach":
                for (i, item) in box.items.enumerated() { _ = a0.call([item, .num(Double(i)), self]) }
                return .null
            case "values", "keys": return .arr(box.items)
            default: break
            }
        }
        if case .map(let box) = self {
            switch method {
            case "has": return .bool(box.entries.contains { $0.0 == a0 })
            case "get": return box.entries.first(where: { $0.0 == a0 })?.1 ?? .null
            case "set":
                if let idx = box.entries.firstIndex(where: { $0.0 == a0 }) { box.entries[idx] = (a0, a1) }
                else { box.entries.append((a0, a1)) }
                return .map(box)
            case "delete":
                if let idx = box.entries.firstIndex(where: { $0.0 == a0 }) { box.entries.remove(at: idx); return .bool(true) }
                return .bool(false)
            case "clear": box.entries.removeAll(); return .null
            case "keys": return .arr(box.entries.map { $0.0 })
            case "values": return .arr(box.entries.map { $0.1 })
            case "entries": return .arr(box.entries.map { .arr([$0.0, $0.1]) })
            case "forEach":
                for (k, v) in box.entries { _ = a0.call([v, k, self]) }
                return .null
            default: break
            }
        }

        // RegExp .test(...)
        if case .dict(let d) = self, let pat = d["__agRegex"] {
            if method == "test" {
                let opts: NSRegularExpression.Options = d["flags"]?.strVal.contains("i") == true ? [.caseInsensitive] : []
                if let re = try? NSRegularExpression(pattern: pat.strVal, options: opts) {
                    let s = a0.strVal
                    let range = NSRange(s.startIndex..<s.endIndex, in: s)
                    return .bool(re.firstMatch(in: s, options: [], range: range) != nil)
                }
                return .bool(false)
            }
        }

        // Array methods
        if case .arr(let list) = self {
            switch method {
            case "map":
                return .arr(list.enumerated().map { i, el in a0.call([el, .num(Double(i)), self]) })
            case "flatMap":
                var out: [AgVal] = []
                for (i, el) in list.enumerated() {
                    let r = a0.call([el, .num(Double(i)), self])
                    if case .arr(let sub) = r { out.append(contentsOf: sub) } else { out.append(r) }
                }
                return .arr(out)
            case "flat":
                var out: [AgVal] = []
                for el in list {
                    if case .arr(let sub) = el { out.append(contentsOf: sub) } else { out.append(el) }
                }
                return .arr(out)
            case "filter":
                return .arr(list.enumerated().filter { i, el in a0.call([el, .num(Double(i)), self]).isTruthy }.map { $0.element })
            case "find":
                for (i, el) in list.enumerated() where a0.call([el, .num(Double(i)), self]).isTruthy { return el }
                return .null
            case "findIndex":
                for (i, el) in list.enumerated() where a0.call([el, .num(Double(i)), self]).isTruthy { return .num(Double(i)) }
                return .num(-1)
            case "some":
                for (i, el) in list.enumerated() where a0.call([el, .num(Double(i)), self]).isTruthy { return .bool(true) }
                return .bool(false)
            case "every":
                for (i, el) in list.enumerated() where !a0.call([el, .num(Double(i)), self]).isTruthy { return .bool(false) }
                return .bool(true)
            case "forEach":
                for (i, el) in list.enumerated() { _ = a0.call([el, .num(Double(i)), self]) }
                return .null
            case "reduce":
                if args.count >= 2 {
                    var acc = a1
                    for (i, el) in list.enumerated() { acc = a0.call([acc, el, .num(Double(i)), self]) }
                    return acc
                } else {
                    guard var acc = list.first else { return .null }
                    for (i, el) in list.dropFirst().enumerated() { acc = a0.call([acc, el, .num(Double(i + 1)), self]) }
                    return acc
                }
            case "sort": return agSorted(a0)
            case "reverse": return agReversed()
            case "slice": return agSlice(a0, a1)
            case "concat":
                var out = list
                for arg in args {
                    if case .arr(let sub) = arg { out.append(contentsOf: sub) } else { out.append(arg) }
                }
                return .arr(out)
            case "includes": return .bool(list.contains(a0))
            case "indexOf":
                if let i = list.firstIndex(of: a0) { return .num(Double(i)) }
                return .num(-1)
            case "lastIndexOf":
                if let i = list.lastIndex(of: a0) { return .num(Double(i)) }
                return .num(-1)
            case "join": return .str(list.map { $0.strVal }.joined(separator: args.isEmpty ? "," : a0.strVal))
            case "at":
                var idx = a0.intVal
                if idx < 0 { idx = list.count + idx }
                return (idx >= 0 && idx < list.count) ? list[idx] : .null
            case "fill":
                return .arr(Array(repeating: a0, count: list.count))
            case "entries":
                return .arr(list.enumerated().map { .arr([.num(Double($0.offset)), $0.element]) })
            default: break
            }
        }

        // Number formatting
        if method == "toFixed" {
            let digits = Swift.max(0, Swift.min(12, args.isEmpty ? 0 : a0.intVal))
            return .str(String(format: "%.*f", digits, self.doubleVal))
        }
        if method == "toLocaleString" {
            if case .num(let d) = self {
                let nf = NumberFormatter()
                nf.numberStyle = .decimal
                nf.locale = Locale(identifier: "en_US")
                return .str(nf.string(from: NSNumber(value: d)) ?? self.strVal)
            }
            return .str(self.strVal)
        }
        if method == "toString" {
            if case .num = self, !args.isEmpty {
                let radix = Swift.max(2, Swift.min(36, a0.intVal))
                if radix != 10 { return .str(String(self.intVal, radix: radix)) }
            }
            return .str(self.strVal)
        }

        // MotionValue fallback methods (get, set, on, onChange, stop) on derived/primitive motion values
        switch method {
        case "get": return self
        case "getVelocity": return .num(0)
        case "set", "jump", "stop", "cancel", "destroy", "clearListeners": return .null
        case "on", "onChange": return AgVal.noopFn
        default: break
        }

        // String methods
        let s = self.strVal
        switch method {
        case "trim": return .str(s.trimmingCharacters(in: .whitespacesAndNewlines))
        case "trimStart": return .str(String(s.drop(while: { $0.isWhitespace })))
        case "trimEnd": return .str(s.replacingOccurrences(of: "\\s+$", with: "", options: .regularExpression))
        case "toLowerCase": return .str(s.lowercased())
        case "toUpperCase": return .str(s.uppercased())
        case "startsWith": return .bool(s.hasPrefix(a0.strVal))
        case "endsWith": return .bool(s.hasSuffix(a0.strVal))
        case "includes": return .bool(s.contains(a0.strVal))
        case "indexOf":
            if let r = s.range(of: a0.strVal) { return .num(Double(s.distance(from: s.startIndex, to: r.lowerBound))) }
            return .num(-1)
        case "slice": return AgVal.str(s).agSlice(a0, a1)
        case "substring":
            let chars = Array(s)
            let i0 = Swift.max(0, Swift.min(chars.count, a0.intVal))
            let i1 = a1.isNull ? chars.count : Swift.max(0, Swift.min(chars.count, a1.intVal))
            let lo = Swift.min(i0, i1), hi = Swift.max(i0, i1)
            return .str(String(chars[lo..<hi]))
        case "charAt":
            let chars = Array(s)
            let idx = a0.intVal
            return (idx >= 0 && idx < chars.count) ? .str(String(chars[idx])) : .str("")
        case "charCodeAt":
            let scalars = Array(s.unicodeScalars)
            let idx = a0.intVal
            return (idx >= 0 && idx < scalars.count) ? .num(Double(scalars[idx].value)) : .num(0)
        case "padStart":
            let targetLen = a0.intVal
            let pad = args.count > 1 && !a1.strVal.isEmpty ? a1.strVal : " "
            if s.count >= targetLen { return .str(s) }
            let needed = targetLen - s.count
            let prefix = String(repeating: pad, count: (needed / pad.count) + 1).prefix(needed)
            return .str(prefix + s)
        case "padEnd":
            let targetLen = a0.intVal
            let pad = args.count > 1 && !a1.strVal.isEmpty ? a1.strVal : " "
            if s.count >= targetLen { return .str(s) }
            let needed = targetLen - s.count
            let suffix = String(repeating: pad, count: (needed / pad.count) + 1).prefix(needed)
            return .str(s + suffix)
        case "repeat":
            return .str(String(repeating: s, count: Swift.max(0, Swift.min(2000, a0.intVal))))
        case "split":
            if case .dict(let rd) = a0, let pat = rd["__agRegex"] {
                if let re = try? NSRegularExpression(pattern: pat.strVal) {
                    let ns = s as NSString
                    let matches = re.matches(in: s, range: NSRange(location: 0, length: ns.length))
                    var parts: [AgVal] = []
                    var last = 0
                    for m in matches {
                        parts.append(AgVal.(ns.substring(with: NSRange(location: last, length: m.range.location - last))))
                        last = m.range.location + m.range.length
                    }
                    parts.append(AgVal.(ns.substring(from: last)))
                    return .arr(parts)
                }
            }
            let sep = a0.strVal
            if sep.isEmpty { return .arr(s.map { .str(String($0)) }) }
            return .arr(s.components(separatedBy: sep).map { .str($0) })
        case "replace", "replaceAll":
            if case .dict(let rd) = a0, let pat = rd["__agRegex"] {
                let isGlobal = method == "replaceAll" || (rd["flags"]?.strVal.contains("g") == true)
                let opts: NSRegularExpression.Options = rd["flags"]?.strVal.contains("i") == true ? [.caseInsensitive] : []
                if let re = try? NSRegularExpression(pattern: pat.strVal, options: opts) {
                    let ns = s as NSString
                    let fullRange = NSRange(location: 0, length: ns.length)
                    if isGlobal {
                        return .str(re.stringByReplacingMatches(in: s, options: [], range: fullRange, withTemplate: a1.strVal))
                    } else if let first = re.firstMatch(in: s, options: [], range: fullRange) {
                        return .str(re.stringByReplacingMatches(in: s, options: [], range: first.range, withTemplate: a1.strVal))
                    }
                }
                return .str(s)
            }
            if method == "replaceAll" {
                return .str(s.replacingOccurrences(of: a0.strVal, with: a1.strVal))
            }
            if let r = s.range(of: a0.strVal) {
                return .str(s.replacingCharacters(in: r, with: a1.strVal))
            }
            return .str(s)
        case "match":
            if case .dict(let rd) = a0, let pat = rd["__agRegex"], let re = try? NSRegularExpression(pattern: pat.strVal) {
                let ns = s as NSString
                if let m = re.firstMatch(in: s, range: NSRange(location: 0, length: ns.length)) {
                    var groups: [AgVal] = []
                    for i in 0..<m.numberOfRanges {
                        let rg = m.range(at: i)
                        groups.append(rg.location != NSNotFound ? .str(ns.substring(with: rg)) : .null)
                    }
                    return .arr(groups)
                }
            }
            return .null
        case "localeCompare":
            let cmp = s.localizedCompare(a0.strVal)
            return .num(cmp == .orderedAscending ? -1 : (cmp == .orderedDescending ? 1 : 0))
        default:
            return .null
        }
    }

    // Static JS Globals
    static func buildArr(_ parts: [AgArrPart]) -> AgVal {
        var out: [AgVal] = []
        for p in parts {
            switch p {
            case .single(let v): out.append(v)
            case .spread(let v): out.append(contentsOf: v.agItems)
            }
        }
        return .arr(out)
    }

    static func buildDict(_ parts: [AgDictPart]) -> AgVal {
        var out: [String: AgVal] = [:]
        for p in parts {
            switch p {
            case .pair(let k, let v): out[k.strVal] = v
            case .spread(let v):
                if case .dict(let d) = v {
                    for (dk, dv) in d { out[dk] = dv }
                }
            }
        }
        return .dict(out)
    }

    static func newSet(_ src: AgVal) -> AgVal { .set(AgSetBox(src.agItems)) }
    static func newMap(_ src: AgVal) -> AgVal {
        var entries: [(AgVal, AgVal)] = []
        for item in src.agItems {
            let pair = item.agItems
            if pair.count >= 2 { entries.append((pair[0], pair[1])) }
        }
        return .map(AgMapBox(entries))
    }
    static func newArray(_ args: [AgVal]) -> AgVal {
        if args.count == 1, case .num(let n) = args[0] {
            return .arr(Array(repeating: .null, count: Swift.max(0, Swift.min(5000, Int(n)))))
        }
        return .arr(args)
    }
    static func newDate(_ args: [AgVal]) -> AgVal {
        let ms = args.first?.doubleVal ?? (Date().timeIntervalSince1970 * 1000.0)
        let date = Date(timeIntervalSince1970: ms / 1000.0)
        let cal = Calendar.current
        return .dict([
        "getTime": makeFn { _ in .num(ms) },
        "getHours": makeFn { _ in .num(Double(cal.component(.hour, from: date))) },
        "getMinutes": makeFn { _ in .num(Double(cal.component(.minute, from: date))) },
        "getSeconds": makeFn { _ in .num(Double(cal.component(.second, from: date))) },
        "toISOString": makeFn { _ in .str(ISO8601DateFormatter().string(from: date)) },
        "toLocaleTimeString": makeFn { _ in
            let df = DateFormatter(); df.dateFormat = "HH:mm:ss"
            return .str(df.string(from: date))
        },
        "toLocaleDateString": makeFn { _ in
            let df = DateFormatter(); df.dateFormat = "MMM d"
            return .str(df.string(from: date))
        }
        ])
    }

    static func isArray(_ v: AgVal) -> AgVal {
        if case .arr = v { return .bool(true) }
        return .bool(false)
    }

    static func arrayFrom(_ src: AgVal, _ mapFn: AgVal) -> AgVal {
        var base: [AgVal] = []
        if case .arr(let a) = src { base = a }
        else if case .set(let b) = src { base = b.items }
        else if case .str(let s) = src { base = s.map { .str(String($0)) } }
        else if case .dict(let d) = src, let lenVal = d["length"] {
            let count = Swift.max(0, Swift.min(5000, lenVal.intVal))
            base = Array(repeating: .null, count: count)
        }
        if case .fn(_, let f) = mapFn {
            return .arr(base.enumerated().map { i, el in f([el, .num(Double(i))]) })
        }
        return .arr(base)
    }

    static func objectKeys(_ v: AgVal) -> AgVal {
        guard case .dict(let d) = v else { return .arr([]) }
        return .arr(d.keys.sorted().map { .str($0) })
    }
    static func objectValues(_ v: AgVal) -> AgVal {
        guard case .dict(let d) = v else { return .arr([]) }
        return .arr(d.keys.sorted().compactMap { d[$0] })
    }
    static func objectEntries(_ v: AgVal) -> AgVal {
        guard case .dict(let d) = v else { return .arr([]) }
        return .arr(d.keys.sorted().compactMap { k in d[k].map { .arr([.str(k), $0]) } })
    }
    static func objectFromEntries(_ v: AgVal) -> AgVal {
        var out: [String: AgVal] = [:]
        for entry in v.agItems {
            let items = entry.agItems
            if items.count >= 2 { out[items[0].strVal] = items[1] }
        }
        return .dict(out)
    }
    static func objectAssign(_ args: [AgVal]) -> AgVal {
        var out: [String: AgVal] = [:]
        for a in args {
            if case .dict(let d) = a {
                for (k, v) in d { out[k] = v }
            }
        }
        return .dict(out)
    }

    static func parseInt(_ sVal: AgVal, _ radixVal: AgVal) -> AgVal {
        let s = sVal.strVal.trimmingCharacters(in: .whitespacesAndNewlines)
        let r = Swift.max(2, Swift.min(36, radixVal.intVal == 0 ? 10 : radixVal.intVal))
        let prefix = s.prefix { $0 == "-" || $0 == "+" || $0.isLetter || $0.isNumber }
        if let v = Int(prefix, radix: r) { return .num(Double(v)) }
        return .num(Double(s) ?? 0)
    }

    static func jsonStringify(_ v: AgVal, _ indentVal: AgVal) -> AgVal {
        func toObj(_ x: AgVal) -> Any {
            switch x {
            case .null: return NSNull()
            case .bool(let b): return b
            case .num(let d): return d
            case .str(let s): return s
            case .arr(let a): return a.map(toObj)
            case .dict(let d): return d.mapValues(toObj)
            default: return x.strVal
            }
        }
        let top = toObj(v)
        guard JSONSerialization.isValidJSONObject(top) else { return .str(v.strVal) }
        let opts: JSONSerialization.WritingOptions = indentVal.intVal > 0 ? [.prettyPrinted, .sortedKeys] : [.sortedKeys]
        if let data = try? JSONSerialization.data(withJSONObject: top, options: opts),
        let s = String(data: data, encoding: .utf8) {
            return .str(s)
        }
        return .str("{}")
    }

    static func jsonParse(_ sVal: AgVal) -> AgVal {
        func fromObj(_ obj: Any) -> AgVal {
            if obj is NSNull { return .null }
            if let b = obj as? Bool { return .bool(b) }
            if let n = obj as? NSNumber { return .num(n.doubleValue) }
            if let s = obj as? String { return .str(s) }
            if let a = obj as? [Any] { return .arr(a.map(fromObj)) }
            if let d = obj as? [String: Any] { return .dict(d.mapValues(fromObj)) }
            return .null
        }
        guard let data = sVal.strVal.data(using: .utf8),
        let obj = try? JSONSerialization.jsonObject(with: data) else { return .null }
        return fromObj(obj)
    }

    static func mathCall(_ fn: String, _ args: [AgVal]) -> AgVal {
        let a = args.first?.doubleVal ?? 0
        let b = args.count > 1 ? args[1].doubleVal : 0
        switch fn {
        case "min": return .num(args.map { $0.doubleVal }.min() ?? 0)
        case "max": return .num(args.map { $0.doubleVal }.max() ?? 0)
        case "round": return .num(a.rounded())
        case "floor": return .num(Foundation.floor(a))
        case "ceil": return .num(Foundation.ceil(a))
        case "abs": return .num(Swift.abs(a))
        case "sqrt": return .num(a >= 0 ? Foundation.sqrt(a) : 0)
        case "pow": return .num(Foundation.pow(a, b))
        case "hypot": return .num(Foundation.hypot(a, b))
        case "sin": return .num(Foundation.sin(a))
        case "cos": return .num(Foundation.cos(a))
        case "tan": return .num(Foundation.tan(a))
        case "asin": return .num(Foundation.asin(Swift.min(1, Swift.max(-1, a))))
        case "acos": return .num(Foundation.acos(Swift.min(1, Swift.max(-1, a))))
        case "atan": return .num(Foundation.atan(a))
        case "atan2": return .num(Foundation.atan2(a, b))
        case "log": return .num(a > 0 ? Foundation.log(a) : 0)
        case "log10": return .num(a > 0 ? Foundation.log10(a) : 0)
        case "log2": return .num(a > 0 ? Foundation.log2(a) : 0)
        case "exp": return .num(Foundation.exp(a))
        case "sign": return .num(a > 0 ? 1 : (a < 0 ? -1 : 0))
        case "trunc": return .num(Foundation.trunc(a))
        case "random": return .num(Double.random(in: 0..<1))
        default: return .num(a)
        }
    }
}

private func _agResolveNext(_ cur: AgVal, _ nextOrFn: AgVal) -> AgVal {
    if case .fn(_, let f) = nextOrFn { return f([cur]) }
    return nextOrFn
}

// MARK: - Optical Iris Mask, CSS ClipPath, & SVG Vector Engine

private struct AgInvertedIrisShape: Shape, Animatable {
    var cxPct: CGFloat
    var cyPct: CGFloat
    var radiusVal: CGFloat
    var isPct: Bool

    var animatableData: AnimatablePair<CGFloat, AnimatablePair<CGFloat, CGFloat>> {
        get { AnimatablePair(cxPct, AnimatablePair(cyPct, radiusVal)) }
        set {
            cxPct = newValue.first
            cyPct = newValue.second.first
            radiusVal = newValue.second.second
        }
    }

    func path(in rect: CGRect) -> Path {
        var p = Path()
        p.addRect(rect)
        let cx = rect.minX + rect.width * (cxPct / 100.0)
        let cy = rect.minY + rect.height * (cyPct / 100.0)
        let r = isPct ? (Swift.min(rect.width, rect.height) * (radiusVal / 100.0)) : radiusVal
        let safeR = Swift.max(2.0, r)
        p.addEllipse(in: CGRect(x: cx - safeR, y: cy - safeR, width: safeR * 2.0, height: safeR * 2.0))
        return p
    }
}

private func _agEvalCssDim(_ raw: String, span: CGFloat) -> CGFloat {
    let s = raw.trimmingCharacters(in: .whitespacesAndNewlines)
    if s.hasPrefix("calc(") && s.hasSuffix(")") {
        let inner = s.dropFirst(5).dropLast().trimmingCharacters(in: .whitespaces)
        if let minusRange = inner.range(of: " - ") {
            let lhs = _agEvalCssDim(String(inner[..<minusRange.lowerBound]), span: span)
            let rhs = _agEvalCssDim(String(inner[minusRange.upperBound...]), span: span)
            return lhs - rhs
        }
        if let plusRange = inner.range(of: " + ") {
            let lhs = _agEvalCssDim(String(inner[..<plusRange.lowerBound]), span: span)
            let rhs = _agEvalCssDim(String(inner[plusRange.upperBound...]), span: span)
            return lhs + rhs
        }
    }
    if s.hasSuffix("%"), let v = Double(s.dropLast()) { return span * CGFloat(v / 100.0) }
    if s.hasSuffix("px"), let v = Double(s.dropLast(2)) { return CGFloat(v) }
    if let v = Double(s) { return CGFloat(v) }
    return 0
}

private func _agParseCssLinearDim(_ raw: String) -> (pct: CGFloat, px: CGFloat) {
    let s = raw.trimmingCharacters(in: .whitespacesAndNewlines)
    if s.hasPrefix("calc(") && s.hasSuffix(")") {
        let inner = s.dropFirst(5).dropLast().trimmingCharacters(in: .whitespaces)
        if let minusRange = inner.range(of: " - ") {
            let l = _agParseCssLinearDim(String(inner[..<minusRange.lowerBound]))
            let r = _agParseCssLinearDim(String(inner[minusRange.upperBound...]))
            return (l.pct - r.pct, l.px - r.px)
        }
        if let plusRange = inner.range(of: " + ") {
            let l = _agParseCssLinearDim(String(inner[..<plusRange.lowerBound]))
            let r = _agParseCssLinearDim(String(inner[plusRange.upperBound...]))
            return (l.pct + r.pct, l.px + r.px)
        }
    }
    if s.hasSuffix("%"), let v = Double(s.dropLast()) { return (CGFloat(v), 0) }
    if s.hasSuffix("px"), let v = Double(s.dropLast(2)) { return (0, CGFloat(v)) }
    if let v = Double(s) { return (0, CGFloat(v)) }
    return (0, 0)
}

private struct AgCssClipShape: Shape, Animatable {
    private enum Mode { case circle, inset, polygon, full }
    private var mode: Mode
    private var rawSpec: String
    var a0: CGFloat = 0
    var a1: CGFloat = 0
    var a2: CGFloat = 0
    var a3: CGFloat = 0
    var b0: CGFloat = 0
    var b1: CGFloat = 0
    var b2: CGFloat = 0
    var b3: CGFloat = 0
    private var cornerRadius: CGFloat = 0

    typealias Pair2 = AnimatablePair<CGFloat, CGFloat>
    typealias Pair4 = AnimatablePair<Pair2, Pair2>

    var animatableData: AnimatablePair<Pair4, Pair4> {
        get {
            AnimatablePair(
            AnimatablePair(AnimatablePair(a0, a1), AnimatablePair(a2, a3)),
            AnimatablePair(AnimatablePair(b0, b1), AnimatablePair(b2, b3))
            )
        }
        set {
            a0 = newValue.first.first.first
            a1 = newValue.first.first.second
            a2 = newValue.first.second.first
            a3 = newValue.first.second.second
            b0 = newValue.second.first.first
            b1 = newValue.second.first.second
            b2 = newValue.second.second.first
            b3 = newValue.second.second.second
        }
    }

    init(spec: String) {
        self.rawSpec = spec
        let trimmed = spec.trimmingCharacters(in: .whitespacesAndNewlines)
        if trimmed.hasPrefix("circle(") && trimmed.hasSuffix(")") {
            self.mode = .circle
            let inner = String(trimmed.dropFirst(7).dropLast())
            let parts = inner.components(separatedBy: " at ")
            let rTok = parts.first?.trimmingCharacters(in: .whitespaces) ?? "50%"
            let rd = _agParseCssLinearDim(rTok)
            self.a0 = rd.pct; self.a1 = rd.px
            var cxDim: (pct: CGFloat, px: CGFloat) = (50, 0)
            var cyDim: (pct: CGFloat, px: CGFloat) = (50, 0)
            if parts.count > 1 {
                let coords = _agSplitCssTokens(parts[1])
                if coords.count >= 1 { cxDim = _agParseCssLinearDim(coords[0]) }
                if coords.count >= 2 { cyDim = _agParseCssLinearDim(coords[1]) }
            }
            self.a2 = cxDim.pct; self.a3 = cxDim.px
            self.b0 = cyDim.pct; self.b1 = cyDim.px
        } else if trimmed.hasPrefix("inset(") && trimmed.hasSuffix(")") {
            self.mode = .inset
            let inner = String(trimmed.dropFirst(6).dropLast())
            let roundParts = inner.components(separatedBy: "round")
            let beforeRound = roundParts.first ?? inner
            if roundParts.count > 1 {
                let cr = _agParseCssLinearDim(roundParts[1])
                self.cornerRadius = cr.px
            }
            let toks = _agSplitCssTokens(beforeRound)
            let td: (pct: CGFloat, px: CGFloat) = toks.count >= 1 ? _agParseCssLinearDim(toks[0]) : (pct: 0, px: 0)
            let rd: (pct: CGFloat, px: CGFloat) = toks.count >= 2 ? _agParseCssLinearDim(toks[1]) : td
            let bd: (pct: CGFloat, px: CGFloat) = toks.count >= 3 ? _agParseCssLinearDim(toks[2]) : td
            let ld: (pct: CGFloat, px: CGFloat) = toks.count >= 4 ? _agParseCssLinearDim(toks[3]) : rd
            self.a0 = td.pct; self.a1 = td.px
            self.a2 = rd.pct; self.a3 = rd.px
            self.b0 = bd.pct; self.b1 = bd.px
            self.b2 = ld.pct; self.b3 = ld.px
        } else if trimmed.hasPrefix("polygon(") && trimmed.hasSuffix(")") {
            self.mode = .polygon
        } else {
            self.mode = .full
        }
    }

    func path(in rect: CGRect) -> Path {
        switch mode {
        case .circle:
            let refDiag = hypot(rect.width, rect.height) / sqrt(2.0)
            let r = refDiag * (a0 / 100.0) + a1
            let cx = rect.minX + rect.width * (a2 / 100.0) + a3
            let cy = rect.minY + rect.height * (b0 / 100.0) + b1
            var p = Path()
            if r > 0.1 {
                p.addEllipse(in: CGRect(x: cx - r, y: cy - r, width: r * 2.0, height: r * 2.0))
            }
            return p
        case .inset:
            let t = rect.height * (a0 / 100.0) + a1
            let r = rect.width * (a2 / 100.0) + a3
            let b = rect.height * (b0 / 100.0) + b1
            let l = rect.width * (b2 / 100.0) + b3
            let sub = CGRect(
            x: rect.minX + l,
            y: rect.minY + t,
            width: Swift.max(0, rect.width - l - r),
            height: Swift.max(0, rect.height - t - b)
            )
            return cornerRadius > 0 ? Path(roundedRect: sub, cornerRadius: cornerRadius) : Path(sub)
        case .polygon:
            let trimmed = rawSpec.trimmingCharacters(in: .whitespacesAndNewlines)
            let inner = String(trimmed.dropFirst(8).dropLast())
            let pairs = inner.components(separatedBy: ",")
            var p = Path()
            var started = false
            for pair in pairs {
                let xy = _agSplitCssTokens(pair)
                guard xy.count >= 2 else { continue }
                let px = rect.minX + _agEvalCssDim(xy[0], span: rect.width)
                let py = rect.minY + _agEvalCssDim(xy[1], span: rect.height)
                if !started { p.move(to: CGPoint(x: px, y: py)); started = true }
                else { p.addLine(to: CGPoint(x: px, y: py)) }
            }
            if started { p.closeSubpath() }
            return p
        case .full:
            return Path(rect)
        }
    }
}

private func _agSplitCssTokens(_ s: String) -> [String] {
    var out: [String] = []
    var cur = ""
    var depth = 0
    for ch in s {
        if ch == "(" { depth += 1; cur.append(ch) }
        else if ch == ")" { depth = Swift.max(0, depth - 1); cur.append(ch) }
        else if ch.isWhitespace && depth == 0 {
            if !cur.isEmpty { out.append(cur); cur = "" }
        } else {
            cur.append(ch)
        }
    }
    if !cur.isEmpty { out.append(cur) }
    return out
}

private struct AgViewBox {
    var minX: CGFloat
    var minY: CGFloat
    var w: CGFloat
    var h: CGFloat
}

private struct AgSvgFill {
    var colors: [Color]
    var isRadial: Bool
    var x1: CGFloat
    var y1: CGFloat
    var x2: CGFloat
    var y2: CGFloat
}

private func _agParseSvgPath(_ d: String, minX: CGFloat = 0, minY: CGFloat = 0, sx: CGFloat = 1, sy: CGFloat = 1) -> Path {
    var path = Path()
    guard !d.isEmpty else { return path }

    // Tokenize commands & numbers (including negative/scientific notation like 1e-4 or 12.3-4.5)
    var tokens: [String] = []
    let chars = Array(d)
    var i = 0
    while i < chars.count {
        let c = chars[i]
        if c.isWhitespace || c == "," { i += 1; continue }
        if c.isLetter {
            tokens.append(String(c))
            i += 1
            continue
        }
        var numStr = ""
        if c == "-" || c == "+" { numStr.append(c); i += 1 }
        var hasDot = false
        while i < chars.count {
            let nc = chars[i]
            if nc.isNumber {
                numStr.append(nc); i += 1
            } else if nc == "." && !hasDot {
                hasDot = true; numStr.append(nc); i += 1
            } else if (nc == "e" || nc == "E") && i + 1 < chars.count {
                numStr.append(nc); i += 1
                if chars[i] == "-" || chars[i] == "+" { numStr.append(chars[i]); i += 1 }
            } else {
                break
            }
        }
        if !numStr.isEmpty { tokens.append(numStr) } else { i += 1 }
    }

    func mapPt(_ x: CGFloat, _ y: CGFloat) -> CGPoint {
        CGPoint(x: (x - minX) * sx, y: (y - minY) * sy)
    }

    var idx = 0
    var cmd: Character = "M"
    var curX: CGFloat = 0
    var curY: CGFloat = 0
    var startX: CGFloat = 0
    var startY: CGFloat = 0
    var lastCtrlX: CGFloat = 0
    var lastCtrlY: CGFloat = 0
    var prevCmd: Character = " "

    func nextNum() -> CGFloat? {
        guard idx < tokens.count, let v = Double(tokens[idx]) else { return nil }
        idx += 1
        return CGFloat(v)
    }

    while idx < tokens.count {
        let tok = tokens[idx]
        if tok.count == 1, let first = tok.first, first.isLetter {
            cmd = first
            idx += 1
            if cmd == "Z" || cmd == "z" {
                path.closeSubpath()
                curX = startX; curY = startY
                prevCmd = cmd
                continue
            }
        }

        switch cmd {
        case "M", "m":
            guard let x = nextNum(), let y = nextNum() else { break }
            curX = cmd == "m" ? curX + x : x
            curY = cmd == "m" ? curY + y : y
            startX = curX; startY = curY
            path.move(to: mapPt(curX, curY))
            cmd = cmd == "m" ? "l" : "L"
        case "L", "l":
            guard let x = nextNum(), let y = nextNum() else { break }
            curX = cmd == "l" ? curX + x : x
            curY = cmd == "l" ? curY + y : y
            path.addLine(to: mapPt(curX, curY))
        case "H", "h":
            guard let x = nextNum() else { break }
            curX = cmd == "h" ? curX + x : x
            path.addLine(to: mapPt(curX, curY))
        case "V", "v":
            guard let y = nextNum() else { break }
            curY = cmd == "v" ? curY + y : y
            path.addLine(to: mapPt(curX, curY))
        case "C", "c":
            guard let x1 = nextNum(), let y1 = nextNum(),
            let x2 = nextNum(), let y2 = nextNum(),
            let x = nextNum(), let y = nextNum() else { break }
            let c1x = cmd == "c" ? curX + x1 : x1
            let c1y = cmd == "c" ? curY + y1 : y1
            let c2x = cmd == "c" ? curX + x2 : x2
            let c2y = cmd == "c" ? curY + y2 : y2
            curX = cmd == "c" ? curX + x : x
            curY = cmd == "c" ? curY + y : y
            path.addCurve(to: mapPt(curX, curY), control1: mapPt(c1x, c1y), control2: mapPt(c2x, c2y))
            lastCtrlX = c2x; lastCtrlY = c2y
        case "S", "s":
            guard let x2 = nextNum(), let y2 = nextNum(),
            let x = nextNum(), let y = nextNum() else { break }
            let hasPrevC = prevCmd == "C" || prevCmd == "c" || prevCmd == "S" || prevCmd == "s"
            let c1x = hasPrevC ? (2 * curX - lastCtrlX) : curX
            let c1y = hasPrevC ? (2 * curY - lastCtrlY) : curY
            let c2x = cmd == "s" ? curX + x2 : x2
            let c2y = cmd == "s" ? curY + y2 : y2
            curX = cmd == "s" ? curX + x : x
            curY = cmd == "s" ? curY + y : y
            path.addCurve(to: mapPt(curX, curY), control1: mapPt(c1x, c1y), control2: mapPt(c2x, c2y))
            lastCtrlX = c2x; lastCtrlY = c2y
        case "Q", "q":
            guard let x1 = nextNum(), let y1 = nextNum(),
            let x = nextNum(), let y = nextNum() else { break }
            let cx = cmd == "q" ? curX + x1 : x1
            let cy = cmd == "q" ? curY + y1 : y1
            curX = cmd == "q" ? curX + x : x
            curY = cmd == "q" ? curY + y : y
            path.addQuadCurve(to: mapPt(curX, curY), control: mapPt(cx, cy))
            lastCtrlX = cx; lastCtrlY = cy
        case "T", "t":
            guard let x = nextNum(), let y = nextNum() else { break }
            let hasPrevQ = prevCmd == "Q" || prevCmd == "q" || prevCmd == "T" || prevCmd == "t"
            let cx = hasPrevQ ? (2 * curX - lastCtrlX) : curX
            let cy = hasPrevQ ? (2 * curY - lastCtrlY) : curY
            curX = cmd == "t" ? curX + x : x
            curY = cmd == "t" ? curY + y : y
            path.addQuadCurve(to: mapPt(curX, curY), control: mapPt(cx, cy))
            lastCtrlX = cx; lastCtrlY = cy
        case "A", "a":
            guard let rxRaw = nextNum(), let ryRaw = nextNum(),
            let xAxisRot = nextNum(), let largeArc = nextNum(),
            let sweep = nextNum(), let x = nextNum(), let y = nextNum() else { break }
            let nx = cmd == "a" ? curX + x : x
            let ny = cmd == "a" ? curY + y : y
            _agAppendSvgArc(&path, x0: curX, y0: curY, rx: abs(rxRaw), ry: abs(ryRaw), phiDeg: xAxisRot, largeArc: largeArc != 0, sweep: sweep != 0, x1: nx, y1: ny, minX: minX, minY: minY, sx: sx, sy: sy)
            curX = nx; curY = ny
        default:
            idx += 1
        }
        prevCmd = cmd
    }

    return path
}

private func _agAppendSvgArc(_ path: inout Path, x0: CGFloat, y0: CGFloat, rx: CGFloat, ry: CGFloat, phiDeg: CGFloat, largeArc: Bool, sweep: Bool, x1: CGFloat, y1: CGFloat, minX: CGFloat, minY: CGFloat, sx: CGFloat, sy: CGFloat) {
    if (x0 == x1 && y0 == y1) || rx == 0 || ry == 0 {
        path.addLine(to: CGPoint(x: (x1 - minX) * sx, y: (y1 - minY) * sy))
        return
    }
    let phi = phiDeg * .pi / 180.0
    let cosPhi = cos(phi), sinPhi = sin(phi)
    let dx2 = (x0 - x1) / 2.0, dy2 = (y0 - y1) / 2.0
    let x1p = cosPhi * dx2 + sinPhi * dy2
    let y1p = -sinPhi * dx2 + cosPhi * dy2
    var rxSq = rx * rx, rySq = ry * ry
    let x1pSq = x1p * x1p, y1pSq = y1p * y1p
    var rxAdj = rx, ryAdj = ry
    let lam = x1pSq / rxSq + y1pSq / rySq
    if lam > 1 {
        let s = sqrt(lam)
        rxAdj *= s; ryAdj *= s
        rxSq = rxAdj * rxAdj; rySq = ryAdj * ryAdj
    }
    let num = Swift.max(0, rxSq * rySq - rxSq * y1pSq - rySq * x1pSq)
    let den = Swift.max(1e-9, rxSq * y1pSq + rySq * x1pSq)
    let sign: CGFloat = (largeArc == sweep) ? -1.0 : 1.0
    let coef = sign * sqrt(num / den)
    let cxp = coef * ((rxAdj * y1p) / ryAdj)
    let cyp = coef * (-(ryAdj * x1p) / rxAdj)
    let cx = cosPhi * cxp - sinPhi * cyp + (x0 + x1) / 2.0
    let cy = sinPhi * cxp + cosPhi * cyp + (y0 + y1) / 2.0

    func vecAngle(_ ux: CGFloat, _ uy: CGFloat, _ vx: CGFloat, _ vy: CGFloat) -> CGFloat {
        let dot = ux * vx + uy * vy
        let len = Swift.max(1e-9, hypot(ux, uy) * hypot(vx, vy))
        let ang = acos(Swift.min(1, Swift.max(-1, dot / len)))
        return (ux * vy - uy * vx) < 0 ? -ang : ang
    }

    let ux = (x1p - cxp) / rxAdj, uy = (y1p - cyp) / ryAdj
    let vx = (-x1p - cxp) / rxAdj, vy = (-y1p - cyp) / ryAdj
    let theta1 = vecAngle(1, 0, ux, uy)
    var dTheta = vecAngle(ux, uy, vx, vy)
    if !sweep && dTheta > 0 { dTheta -= 2 * .pi }
    else if sweep && dTheta < 0 { dTheta += 2 * .pi }

    let segs = Swift.max(1, Int(ceil(abs(dTheta) / (.pi / 2.0))))
    let delta = dTheta / CGFloat(segs)
    let alpha = (4.0 / 3.0) * tan(delta / 4.0)

    var t = theta1
    for _ in 0..<segs {
        let cos1 = cos(t), sin1 = sin(t)
        let cos2 = cos(t + delta), sin2 = sin(t + delta)
        let p1x = cx + rxAdj * cosPhi * cos1 - ryAdj * sinPhi * sin1
        let p1y = cy + rxAdj * sinPhi * cos1 + ryAdj * cosPhi * sin1
        let d1x = -rxAdj * cosPhi * sin1 - ryAdj * sinPhi * cos1
        let d1y = -rxAdj * sinPhi * sin1 + ryAdj * cosPhi * cos1
        let p2x = cx + rxAdj * cosPhi * cos2 - ryAdj * sinPhi * sin2
        let p2y = cy + rxAdj * sinPhi * cos2 + ryAdj * cosPhi * sin2
        let d2x = -rxAdj * cosPhi * sin2 - ryAdj * sinPhi * cos2
        let d2y = -rxAdj * sinPhi * sin2 + ryAdj * cosPhi * cos2
        path.addCurve(
        to: CGPoint(x: (p2x - minX) * sx, y: (p2y - minY) * sy),
        control1: CGPoint(x: (p1x + alpha * d1x - minX) * sx, y: (p1y + alpha * d1y - minY) * sy),
        control2: CGPoint(x: (p2x - alpha * d2x - minX) * sx, y: (p2y - alpha * d2y - minY) * sy)
        )
        t += delta
    }
}

private struct AgLucideIcon: View {
    let paths: [String]
    var size: CGFloat = 14
    var color: Color = AgentUI.ColorToken.fgMuted
    var strokeWidth: CGFloat = 2.0

    var body: some View {
        Canvas { context, sz in
            let sx = sz.width / 24.0
            let sy = sz.height / 24.0
            let lw = strokeWidth * Swift.min(sx, sy)
            let style = StrokeStyle(lineWidth: Swift.max(1.0, lw), lineCap: .round, lineJoin: .round)
            for d in paths {
                let p = _agParseSvgPath(d, minX: 0, minY: 0, sx: sx, sy: sy)
                context.stroke(p, with: .color(color), style: style)
            }
        }
        .frame(width: size, height: size)
        .accessibilityHidden(true)
    }
}

private struct _AgBlurSwapLabelView: View {
    let text: String

    var body: some View {
        ZStack(alignment: .leading) {
            Text(text)
            .id(text)
            .transition(.asymmetric(insertion: .opacity.combined(with: .offset(y: 4)), removal: .opacity.combined(with: .offset(y: -4))))
        }
        .clipped()
        .animation(AgentUI.Motion.snappy, value: text)
    }
}

private struct _AgCssTransformModifier: ViewModifier {
    var spec: String
    var origin: String = "center"

    func body(content: Content) -> some View {
        let p = Self.parse(spec)
        let anchor = Self.parseAnchor(origin)
        content
        .scaleEffect(x: p.sx, y: p.sy, anchor: anchor)
        .rotationEffect(.degrees(p.rotZ), anchor: anchor)
        .rotation3DEffect(.degrees(p.rotX), axis: (x: 1, y: 0, z: 0), anchor: anchor, perspective: 0.5)
        .rotation3DEffect(.degrees(p.rotY), axis: (x: 0, y: 1, z: 0), anchor: anchor, perspective: 0.5)
        .offset(x: p.tx, y: p.ty)
    }

    private static func parseAnchor(_ s: String) -> UnitPoint {
        let l = s.lowercased()
        if l.contains("left") && l.contains("top") { return .topLeading }
        if l.contains("right") && l.contains("top") { return .topTrailing }
        if l.contains("left") && l.contains("bottom") { return .bottomLeading }
        if l.contains("right") && l.contains("bottom") { return .bottomTrailing }
        if l.contains("left") || l.hasPrefix("0 ") || l == "0" { return .leading }
        if l.contains("right") || l.hasPrefix("100%") { return .trailing }
        if l.contains("top") { return .top }
        if l.contains("bottom") { return .bottom }
        return .center
    }

    private static func parseScalar(_ tok: String) -> (val: Double, isPct: Bool) {
        let t = tok.trimmingCharacters(in: .whitespacesAndNewlines)
        if t.hasSuffix("%"), let v = Double(t.dropLast()) { return (v, true) }
        if t.hasSuffix("deg"), let v = Double(t.dropLast(3)) { return (v, false) }
        if t.hasSuffix("px"), let v = Double(t.dropLast(2)) { return (v, false) }
        return (Double(t) ?? 0, false)
    }

    private static func parse(_ s: String) -> (tx: CGFloat, ty: CGFloat, sx: CGFloat, sy: CGFloat, rotZ: Double, rotX: Double, rotY: Double) {
        var tx: CGFloat = 0, ty: CGFloat = 0
        var sx: CGFloat = 1, sy: CGFloat = 1
        var rotZ: Double = 0, rotX: Double = 0, rotY: Double = 0
        var rest = s[...]
        while let openIdx = rest.firstIndex(of: "("),
        let closeIdx = rest[openIdx...].firstIndex(of: ")") {
            let fnName = rest[..<openIdx].trimmingCharacters(in: .whitespacesAndNewlines).split(whereSeparator: { $0.isWhitespace }).last.map(String.init) ?? ""
            let argsStr = String(rest[rest.index(after: openIdx)..<closeIdx])
            let args = argsStr.split(separator: ",").map { parseScalar(String($0)) }
            switch fnName {
            case "translate3d", "translate":
                if let a0 = args.first, !a0.isPct { tx += CGFloat(a0.val) }
                if args.count >= 2, !args[1].isPct { ty += CGFloat(args[1].val) }
            case "translateX":
                if let a0 = args.first, !a0.isPct { tx += CGFloat(a0.val) }
            case "translateY":
                if let a0 = args.first, !a0.isPct { ty += CGFloat(a0.val) }
            case "scale":
                if let a0 = args.first {
                    let v0 = CGFloat(a0.isPct ? a0.val / 100.0 : a0.val)
                    sx *= v0
                    sy *= args.count >= 2 ? CGFloat(args[1].isPct ? args[1].val / 100.0 : args[1].val) : v0
                }
            case "scaleX":
                if let a0 = args.first { sx *= CGFloat(a0.isPct ? a0.val / 100.0 : a0.val) }
            case "scaleY":
                if let a0 = args.first { sy *= CGFloat(a0.isPct ? a0.val / 100.0 : a0.val) }
            case "rotate", "rotateZ":
                if let a0 = args.first { rotZ += a0.val }
            case "rotateX":
                if let a0 = args.first { rotX += a0.val }
            case "rotateY":
                if let a0 = args.first { rotY += a0.val }
            default:
                break
            }
            rest = rest[rest.index(after: closeIdx)...]
        }
        return (tx, ty, sx, sy, rotZ, rotX, rotY)
    }
}

private struct _AgSpringSwitchView: View {
    var checked: Bool
    var onToggle: (Bool) -> Void

    var body: some View {
        Button {
            onToggle(!checked)
        } label: {
            ZStack(alignment: checked ? .trailing : .leading) {
                Capsule(style: .continuous)
                .fill(checked ? AgentUI.ColorToken.blue : Color(.sRGB, red: 0.89, green: 0.89, blue: 0.91, opacity: 0.92))
                Circle()
                .fill(Color.white)
                .frame(width: 16, height: 16)
                .padding(2)
                .shadow(color: Color.black.opacity(0.16), radius: 1.5, x: 0, y: 1)
            }
            .frame(width: 35, height: 20)
            .animation(AgentUI.Motion.crisp, value: checked)
        }
        .buttonStyle(.plain)
    }
}

private struct _AgStatusPillView: View {
    var status: String
    var interactive: Bool
    var onTap: () -> Void

    private var tone: (String, Color) {
        switch status {
        case "running": return ("Running", AgentUI.ColorToken.blue)
        case "done": return ("Done", AgentUI.ColorToken.green)
        case "needs-you": return ("Needs you", AgentUI.ColorToken.amber)
        case "failed": return ("Failed", AgentUI.ColorToken.red)
        case "stopped": return ("Stopped", AgentUI.ColorToken.zinc)
        default: return ("Queued", AgentUI.ColorToken.fgSubtle)
        }
    }

    var body: some View {
        let (label, col) = tone
        let pill = HStack(spacing: 4) {
            if status == "running" {
                AgentRaySpinner(size: 10, color: col)
            } else if status == "done" {
                AgentCheckCircle(checked: true, size: 11, tint: col)
            } else {
                Circle().fill(col).frame(width: 6, height: 6)
            }
            Text(label).font(.system(size: 11, weight: .medium)).foregroundStyle(col)
        }
        .padding(.horizontal, 8)
        .padding(.vertical, 2.5)
        .background(Capsule(style: .continuous).fill(col.opacity(0.11)))

        if interactive {
            Button(action: onTap) { pill }.buttonStyle(.plain)
        } else {
            pill
        }
    }
}

private struct _AgToolBadgeClusterView: View {
    var tools: [String]
    var iconMap: [String: [String]]

    private func iconForTool(_ kind: String) -> String {
        switch kind {
        case "github": return "GitBranch"
        case "terminal": return "Terminal"
        case "search": return "Search"
        case "browser": return "Globe"
        case "code": return "Code2"
        case "doc": return "FileText"
        case "sheet": return "Table2"
        case "slides": return "Presentation"
        case "database": return "Database"
        case "slack": return "MessageSquare"
        case "mail": return "Mail"
        case "stripe": return "CreditCard"
        case "crm": return "Users"
        case "shield": return "Shield"
        case "chart": return "BarChart3"
        default: return "Cpu"
        }
    }

    var body: some View {
        HStack(spacing: 3) {
            ForEach(Array(tools.enumerated()), id: \.offset) { _, tool in
                let ic = iconForTool(tool)
                ZStack {
                    RoundedRectangle(cornerRadius: 4, style: .continuous)
                    .fill(AgentUI.ColorToken.surfaceMuted)
                    AgLucideIcon(paths: iconMap[ic] ?? [], size: 10, color: AgentUI.ColorToken.fgMuted)
                }
                .frame(width: 16, height: 16)
            }
        }
    }
}

private struct AgSelectAction {
    var handler: (String) -> Void = { _ in }
}

private struct AgSelectActionKey: EnvironmentKey {
    static let defaultValue = AgSelectAction()
}

private extension EnvironmentValues {
    var agSelectHandler: AgSelectAction {
        get { self[AgSelectActionKey.self] }
        set { self[AgSelectActionKey.self] = newValue }
    }
}

private struct _AgSelectOptionButton<Label: View>: View {
    let value: String
    @ViewBuilder let label: () -> Label
    @Environment(\.agSelectHandler) private var selectAction

    var body: some View {
        Button {
            selectAction.handler(value)
        } label: {
            label()
        }
    }
}

private struct _AgDynamicMotionModifier: ViewModifier {
    var anim: AgVal

    private static func scalar(_ v: AgVal, fallback: CGFloat) -> CGFloat {
        if v.isNull { return fallback }
        if case .arr(let a) = v { return a.last?.cgFloat ?? fallback }
        return v.cgFloat
    }

    func body(content: Content) -> some View {
        let sc = Self.scalar(anim["scale"], fallback: 1.0)
        let scX = anim["scaleX"].isNull ? sc : Self.scalar(anim["scaleX"], fallback: 1.0)
        let scY = anim["scaleY"].isNull ? sc : Self.scalar(anim["scaleY"], fallback: 1.0)
        let rotZ = anim["rotate"].isNull ? Self.scalar(anim["rotateZ"], fallback: 0.0) : Self.scalar(anim["rotate"], fallback: 0.0)
        let rotX = Self.scalar(anim["rotateX"], fallback: 0.0)
        let rotY = Self.scalar(anim["rotateY"], fallback: 0.0)
        let dx = Self.scalar(anim["x"], fallback: 0.0)
        let dy = Self.scalar(anim["y"], fallback: 0.0)
        let op = Self.scalar(anim["opacity"], fallback: 1.0)

        content
        .scaleEffect(x: scX, y: scY)
        .rotationEffect(.degrees(Double(rotZ)))
        .rotation3DEffect(.degrees(Double(rotX)), axis: (x: 1, y: 0, z: 0), perspective: 0.5)
        .rotation3DEffect(.degrees(Double(rotY)), axis: (x: 0, y: 1, z: 0), perspective: 0.5)
        .offset(x: dx, y: dy)
        .opacity(Double(op))
        .animation(AgentUI.Motion.snappy, value: anim)
    }
}

private struct _AgDynamicTwModifier: ViewModifier {
    var cls: String
    var cornerRadius: CGFloat

    func body(content: Content) -> some View {
        let parsed = Self.parse(cls)
        content
        .modifier(_AgOptionalFg(color: parsed.fg))
        .background {
            if let bg = parsed.bg {
                RoundedRectangle(cornerRadius: cornerRadius, style: .continuous).fill(bg)
            }
        }
        .rotationEffect(.degrees(parsed.rotDeg))
        .opacity(parsed.opacity)
    }

    private struct _AgOptionalFg: ViewModifier {
        var color: Color?
        func body(content: Content) -> some View {
            if let c = color { content.foregroundStyle(c) } else { content }
        }
    }

    private static func parse(_ s: String) -> (bg: Color?, fg: Color?, rotDeg: Double, opacity: Double) {
        var bg: Color? = nil
        var fg: Color? = nil
        var rot: Double = 0
        var op: Double = 1.0
        for tok in s.split(whereSeparator: { $0.isWhitespace }) {
            if tok.hasPrefix("dark:") || tok.hasPrefix("hover:") || tok.hasPrefix("focus") || tok.hasPrefix("group") { continue }
            if tok == "-rotate-90" { rot = -90; continue }
            if tok == "rotate-90" { rot = 90; continue }
            if tok == "rotate-180" { rot = 180; continue }
            if tok.hasPrefix("opacity-"), let v = Double(tok.dropFirst(8)) { op = v / 100.0; continue }
            if tok.hasPrefix("bg-"), let c = _agParseTwColorToken(String(tok.dropFirst(3))) { bg = c; continue }
            if tok.hasPrefix("text-"), let c = _agParseTwColorToken(String(tok.dropFirst(5))) { fg = c; continue }
        }
        return (bg, fg, rot, op)
    }
}

private func _agParseTwColorToken(_ raw: String) -> Color? {
    var alphaOverride: Double? = nil
    var base = raw
    if let slash = raw.lastIndex(of: "/"), !raw[slash...].contains(")") {
        let after = raw[raw.index(after: slash)...]
        if let pct = Double(after) { alphaOverride = Swift.max(0, Swift.min(1, pct / 100.0)) }
        base = String(raw[..<slash])
    }
    let applyA: (Color) -> Color = { c in
        if let a = alphaOverride { return c.opacity(a) }
        return c
    }
    switch base {
    case "white": return applyA(.white)
    case "black": return applyA(.black)
    case "transparent": return .clear
    case "[var(--surface)]", "[var(--surface-elevated)]": return applyA(AgentUI.ColorToken.surface)
    case "[var(--surface-subtle)]", "[var(--chart-tile)]": return applyA(AgentUI.ColorToken.surfaceSubtle)
    case "[var(--surface-muted)]": return applyA(AgentUI.ColorToken.surfaceMuted)
    case "[var(--surface-hover)]": return applyA(AgentUI.ColorToken.surfaceHover)
    case "[var(--fg)]": return applyA(AgentUI.ColorToken.fg)
    case "[var(--fg-strong)]": return applyA(AgentUI.ColorToken.fgStrong)
    case "[var(--fg-muted)]": return applyA(AgentUI.ColorToken.fgMuted)
    case "[var(--fg-subtle)]": return applyA(AgentUI.ColorToken.fgSubtle)
    default: break
    }
    if base.contains("zinc-900") || base.contains("zinc-950") || base.contains("slate-900") { return applyA(AgentUI.ColorToken.primary) }
    if base.contains("zinc-100") || base.contains("zinc-200") || base.contains("slate-100") { return applyA(AgentUI.ColorToken.surfaceMuted) }
    if base.contains("zinc-") || base.contains("slate-") || base.contains("gray-") { return applyA(AgentUI.ColorToken.zinc) }
    if base.contains("sky-") || base.contains("blue-") || base.contains("cyan-") { return applyA(AgentUI.ColorToken.blue) }
    if base.contains("emerald-") || base.contains("green-") || base.contains("teal-") { return applyA(AgentUI.ColorToken.green) }
    if base.contains("amber-") || base.contains("orange-") || base.contains("yellow-") { return applyA(AgentUI.ColorToken.amber) }
    if base.contains("rose-") || base.contains("red-") || base.contains("pink-") { return applyA(AgentUI.ColorToken.red) }
    if base.contains("violet-") || base.contains("indigo-") || base.contains("purple-") || base.contains("fuchsia-") { return applyA(AgentUI.ColorToken.violet) }
    return nil
}

