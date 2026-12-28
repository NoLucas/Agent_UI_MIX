import SwiftUI
import Foundation

// MARK: - AgentLanesView

public struct AgentLanesView: View {
    private let p_props: AgVal
    @State private var autoPlayActive: Bool = true
    @State private var refSizes: [String: CGSize] = [:]
    @State private var _dragOffsets: [String: CGSize] = [:]
    @State private var _dragBases: [String: CGPoint] = [:]
    @State private var _dragPrevTrans: [String: CGSize] = [:]
    @State private var _pointerDownActive: Set<String> = []
    @State private var _timers = AgTimerBag()
    @State private var s_internalLanes: AgVal
    @State private var s_internalWindowMinutes: AgVal
    @State private var s_selected: AgVal
    @State private var s_scrubPct: AgVal
    @State private var r_lastScrubRef: AgRefBox
    @State private var r_gridRef: AgRefBox

    public init() {
        let _initProps: AgVal = .dict([:])
        let v_controlledLanes: AgVal = (_initProps["lanes"]).agCoal(AgVal.null)
        let v_controlledWindowMinutes: AgVal = (_initProps["windowMinutes"]).agCoal(AgVal.null)
        let v_onWindowChange: AgVal = _initProps["onWindowChange"]
        let v_onSelectTask: AgVal = _initProps["onSelectTask"]
        let v_onResolveTask: AgVal = _initProps["onResolveTask"]
        let v_title: AgVal = (_initProps["title"]).agCoal(AgVal.str("Agents"))
        let v_clsName: AgVal = _initProps["class\u{004E}ame"]
        let v_internalLanes: AgVal = AgentLanesView._agUnwrapInit(AgentLanesView.m_DEFAULT_LANES)
        self._s_internalLanes = State(initialValue: v_internalLanes)
        let v_setInternalLanes: AgVal = AgVal.noopFn
        let v_internalWindowMinutes: AgVal = AgentLanesView._agUnwrapInit(AgVal.num(30))
        self._s_internalWindowMinutes = State(initialValue: v_internalWindowMinutes)
        let v_setInternalWindowMinutes: AgVal = AgVal.noopFn
        let v_lanes: AgVal = (v_controlledLanes).agCoal(v_internalLanes)
        let v_windowMinutes: AgVal = (v_controlledWindowMinutes).agCoal(v_internalWindowMinutes)
        let v_selected: AgVal = AgentLanesView._agUnwrapInit(AgVal.null)
        self._s_selected = State(initialValue: v_selected)
        let v_setSelected: AgVal = AgVal.noopFn
        let v_scrubPct: AgVal = AgentLanesView._agUnwrapInit(AgVal.null)
        self._s_scrubPct = State(initialValue: v_scrubPct)
        let v_setScrubPct: AgVal = AgVal.noopFn
        let _rb_lastScrubRef = AgRefBox(AgVal.num(50))
        self._r_lastScrubRef = State(initialValue: _rb_lastScrubRef)
        let v_lastScrubRef: AgVal = .dict(["current": _rb_lastScrubRef.current])
        let _rb_gridRef = AgRefBox(AgentLanesView._agTargetElement(nil))
        self._r_gridRef = State(initialValue: _rb_gridRef)
        let v_gridRef: AgVal = .dict(["current": _rb_gridRef.current])
        self.p_props = _initProps
        _ = v_controlledLanes
        _ = v_controlledWindowMinutes
        _ = v_onWindowChange
        _ = v_onSelectTask
        _ = v_onResolveTask
        _ = v_title
        _ = v_clsName
        _ = v_internalLanes
        _ = v_setInternalLanes
        _ = v_internalWindowMinutes
        _ = v_setInternalWindowMinutes
        _ = v_lanes
        _ = v_windowMinutes
        _ = v_selected
        _ = v_setSelected
        _ = v_scrubPct
        _ = v_setScrubPct
        _ = v_lastScrubRef
        _ = v_gridRef
    }

    private static let m_WINDOWS: AgVal = AgVal.arr([AgVal.num(15), AgVal.num(30), AgVal.num(60)])
    private static let m_LABEL_COL_W: AgVal = AgVal.num(144)
    private static let m_DEFAULT_LANES: AgVal = AgVal.arr([AgVal.dict(["id": AgVal.str("researcher"), "name": AgVal.str("Researcher"), "model": AgVal.str("Opus 5.5"), "tasks": AgVal.arr([AgVal.dict(["id": AgVal.str("t1"), "title": AgVal.str("Competitor pricing"), "startMin": (AgVal.num(25)).agNeg, "endMin": (AgVal.num(14)).agNeg, "status": AgVal.str("done"), "tools": AgVal.arr([AgVal.str("search"), AgVal.str("browser")]), "cost": AgVal.num(0.24), "summary": AgVal.str("Compared 5 SaaS competitors across 3 tiers.")]), AgVal.dict(["id": AgVal.str("t2"), "title": AgVal.str("Customer interviews"), "startMin": (AgVal.num(9)).agNeg, "endMin": AgVal.num(0), "status": AgVal.str("running"), "tools": AgVal.arr([AgVal.str("doc"), AgVal.str("chart")]), "cost": AgVal.num(0.18), "summary": AgVal.str("Extracting willingness-to-pay quotes from 18 transcripts.")])])]), AgVal.dict(["id": AgVal.str("writer"), "name": AgVal.str("Writer"), "model": AgVal.str("Sonnet 5.5"), "tasks": AgVal.arr([AgVal.dict(["id": AgVal.str("t3"), "title": AgVal.str("Draft pricing page"), "startMin": (AgVal.num(13)).agNeg, "endMin": AgVal.num(0), "status": AgVal.str("running"), "tools": AgVal.arr([AgVal.str("doc")]), "cost": AgVal.num(0.19), "summary": AgVal.str("Writing hero headline, feature matrix, and FAQ.")])])]), AgVal.dict(["id": AgVal.str("reviewer"), "name": AgVal.str("Reviewer"), "model": AgVal.str("GPT-6 Sui"), "tasks": AgVal.arr([AgVal.dict(["id": AgVal.str("t4"), "title": AgVal.str("PR #482 billing"), "startMin": (AgVal.num(26)).agNeg, "endMin": (AgVal.num(18)).agNeg, "status": AgVal.str("done"), "tools": AgVal.arr([AgVal.str("github"), AgVal.str("code")]), "cost": AgVal.num(0.11), "summary": AgVal.str("Approved after checking Stripe proration edge cases.")])])]), AgVal.dict(["id": AgVal.str("ops"), "name": AgVal.str("Ops"), "model": AgVal.str("Gemini 3.8 Flash"), "tasks": AgVal.arr([AgVal.dict(["id": AgVal.str("t5"), "title": AgVal.str("Sync CRM"), "startMin": (AgVal.num(28)).agNeg, "endMin": (AgVal.num(20)).agNeg, "status": AgVal.str("done"), "tools": AgVal.arr([AgVal.str("crm")]), "cost": AgVal.num(0.05), "summary": AgVal.str("Synced 1,420 accounts with updated plan metadata.")]), AgVal.dict(["id": AgVal.str("t6"), "title": AgVal.str("Rotate API keys"), "startMin": (AgVal.num(11)).agNeg, "endMin": (AgVal.num(2)).agNeg, "status": AgVal.str("needs-you"), "tools": AgVal.arr([AgVal.str("shield")]), "cost": AgVal.num(0.02), "ask": AgVal.str("Confirm rotating production Stripe webhook secret in 2 regions.")])])])])
    private static let m_formatOffsetLabel: AgVal = AgVal.makeFn { _args in
        let v_offsetMin: AgVal = (0 < _args.count ? _args[0] : AgVal.null)
        if (AgVal.bool((AgVal.mathCall("abs", [v_offsetMin])).agLt(AgVal.num(0.2)))).isTruthy {
            return AgVal.str("Now")
        }
        let v_absSec: AgVal = AgVal.mathCall("round", [(AgVal.mathCall("abs", [v_offsetMin])).agMul(AgVal.num(60))])
        let v_m: AgVal = AgVal.mathCall("floor", [(v_absSec).agDiv(AgVal.num(60))])
        let v_s: AgVal = (v_absSec).agMod(AgVal.num(60))
        return ((AgVal.bool((v_s).agEq(AgVal.num(0)))).isTruthy ? (AgVal.str("-" + (v_m).strVal + "m")) : (AgVal.str("-" + (v_m).strVal + "m " + (((v_s).agInvoke("toString", [])).agInvoke("padStart", [AgVal.num(2), AgVal.str("0")])).strVal + "s")))
    }

    private static let _agIcons: [String: [String]] = [
    "Activity": ["M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2"],
    "AlertTriangle": ["M 12 4 C 16.418 4, 20 7.582, 20 12 C 20 16.418, 16.418 20, 12 20 C 7.582 20, 4 16.418, 4 12 C 4 7.582, 7.582 4, 12 4 Z"],
    "BarChart3": ["M 12 4 C 16.418 4, 20 7.582, 20 12 C 20 16.418, 16.418 20, 12 20 C 7.582 20, 4 16.418, 4 12 C 4 7.582, 7.582 4, 12 4 Z"],
    "Bell": ["M10.268 21a2 2 0 0 0 3.464 0", "M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326"],
    "Check": ["M20 6 9 17l-5-5"],
    "Circle": ["M 12 2 C 17.523 2, 22 6.477, 22 12 C 22 17.523, 17.523 22, 12 22 C 6.477 22, 2 17.523, 2 12 C 2 6.477, 6.477 2, 12 2 Z"],
    "Clock": ["M 12 2 C 17.523 2, 22 6.477, 22 12 C 22 17.523, 17.523 22, 12 22 C 6.477 22, 2 17.523, 2 12 C 2 6.477, 6.477 2, 12 2 Z", "M12 6v6l4 2"],
    "Code2": ["M 12 4 C 16.418 4, 20 7.582, 20 12 C 20 16.418, 16.418 20, 12 20 C 7.582 20, 4 16.418, 4 12 C 4 7.582, 7.582 4, 12 4 Z"],
    "Cpu": ["M12 20v2", "M12 2v2", "M17 20v2", "M17 2v2", "M2 12h2", "M2 17h2", "M2 7h2", "M20 12h2", "M20 17h2", "M20 7h2", "M7 20v2", "M7 2v2", "M 6 4 L 18 4 C 19.105 4, 20 4.895, 20 6 L 20 18 C 20 19.105, 19.105 20, 18 20 L 6 20 C 4.895 20, 4 19.105, 4 18 L 4 6 C 4 4.895, 4.895 4, 6 4 Z", "M 9 8 L 15 8 C 15.552 8, 16 8.448, 16 9 L 16 15 C 16 15.552, 15.552 16, 15 16 L 9 16 C 8.448 16, 8 15.552, 8 15 L 8 9 C 8 8.448, 8.448 8, 9 8 Z"],
    "CreditCard": ["M 4 5 L 20 5 C 21.105 5, 22 5.895, 22 7 L 22 17 C 22 18.105, 21.105 19, 20 19 L 4 19 C 2.895 19, 2 18.105, 2 17 L 2 7 C 2 5.895, 2.895 5, 4 5 Z", "M 2 10 L 22 10", "M6 14h2"],
    "Database": ["M 12 2 C 16.971 2, 21 3.343, 21 5 C 21 6.657, 16.971 8, 12 8 C 7.029 8, 3 6.657, 3 5 C 3 3.343, 7.029 2, 12 2 Z", "M3 5v14a9 3 0 0 0 18 0V5", "M3 12a9 3 0 0 0 18 0"],
    "FileText": ["M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z", "M14 2v5a1 1 0 0 0 1 1h5", "M10 9H8", "M16 13H8", "M16 17H8"],
    "GitBranch": ["M15 6a9 9 0 0 0-9 9V3", "M 18 3 C 19.657 3, 21 4.343, 21 6 C 21 7.657, 19.657 9, 18 9 C 16.343 9, 15 7.657, 15 6 C 15 4.343, 16.343 3, 18 3 Z", "M 6 15 C 7.657 15, 9 16.343, 9 18 C 9 19.657, 7.657 21, 6 21 C 4.343 21, 3 19.657, 3 18 C 3 16.343, 4.343 15, 6 15 Z"],
    "Globe": ["M 12 2 C 17.523 2, 22 6.477, 22 12 C 22 17.523, 17.523 22, 12 22 C 6.477 22, 2 17.523, 2 12 C 2 6.477, 6.477 2, 12 2 Z", "M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20", "M2 12h20"],
    "Mail": ["m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7", "M 4 4 L 20 4 C 21.105 4, 22 4.895, 22 6 L 22 18 C 22 19.105, 21.105 20, 20 20 L 4 20 C 2.895 20, 2 19.105, 2 18 L 2 6 C 2 4.895, 2.895 4, 4 4 Z"],
    "MessageSquare": ["M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z"],
    "Pause": ["M 15 3 L 18 3 C 18.552 3, 19 3.448, 19 4 L 19 20 C 19 20.552, 18.552 21, 18 21 L 15 21 C 14.448 21, 14 20.552, 14 20 L 14 4 C 14 3.448, 14.448 3, 15 3 Z", "M 6 3 L 9 3 C 9.552 3, 10 3.448, 10 4 L 10 20 C 10 20.552, 9.552 21, 9 21 L 6 21 C 5.448 21, 5 20.552, 5 20 L 5 4 C 5 3.448, 5.448 3, 6 3 Z"],
    "Presentation": ["M2 3h20", "M21 3v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V3", "m7 21 5-5 5 5"],
    "Search": ["m21 21-4.34-4.34", "M 11 3 C 15.418 3, 19 6.582, 19 11 C 19 15.418, 15.418 19, 11 19 C 6.582 19, 3 15.418, 3 11 C 3 6.582, 6.582 3, 11 3 Z"],
    "Shield": ["M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"],
    "Table2": ["M3 9h18", "M9 3v18", "M 5 3 L 19 3 C 20.105 3, 21 3.895, 21 5 L 21 19 C 21 20.105, 20.105 21, 19 21 L 5 21 C 3.895 21, 3 20.105, 3 19 L 3 5 C 3 3.895, 3.895 3, 5 3 Z"],
    "Terminal": ["M12 19h8", "m4 17 6-6-6-6"],
    "Users": ["M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2", "M16 3.128a4 4 0 0 1 0 7.744", "M22 21v-2a4 4 0 0 0-3-3.87", "M 9 3 C 11.209 3, 13 4.791, 13 7 C 13 9.209, 11.209 11, 9 11 C 6.791 11, 5 9.209, 5 7 C 5 4.791, 6.791 3, 9 3 Z"],
    "X": ["M18 6 6 18", "m6 6 12 12"]
    ]

    public var body: some View {
        renderContent()

        .onDisappear { _timers.cancelAll() }
    }

    private func buildScope() -> [String: AgVal] {
        let v_controlledLanes: AgVal = (p_props["lanes"]).agCoal(AgVal.null)
        let v_controlledWindowMinutes: AgVal = (p_props["windowMinutes"]).agCoal(AgVal.null)
        let v_onWindowChange: AgVal = p_props["onWindowChange"]
        let v_onSelectTask: AgVal = p_props["onSelectTask"]
        let v_onResolveTask: AgVal = p_props["onResolveTask"]
        let v_title: AgVal = (p_props["title"]).agCoal(AgVal.str("Agents"))
        let v_clsName: AgVal = p_props["class\u{004E}ame"]
        let v_lanes: AgVal = (v_controlledLanes).agCoal(s_internalLanes)
        let v_windowMinutes: AgVal = (v_controlledWindowMinutes).agCoal(s_internalWindowMinutes)
        if (AgVal.bool(!(s_scrubPct).agEq(AgVal.null))).isTruthy {
            r_lastScrubRef.current = s_scrubPct
        }
        let v_smoothScrubPct: AgVal = (s_scrubPct).agCoal(r_lastScrubRef.current)
        let v_summary: AgVal = (AgVal.makeFn { _args in
            var v_running: AgVal = AgVal.num(0)
            var v_needsYou: AgVal = AgVal.num(0)
            for _iter3 in (v_lanes).agItems {
                let v_lane: AgVal = _iter3
                for _iter4 in ((v_lane)["tasks"]).agItems {
                    let v_task: AgVal = _iter4
                    if (AgVal.bool(((v_task)["status"]).agEq(AgVal.str("running")))).isTruthy {
                        v_running = (v_running).agAdd(AgVal.num(1))
                    }
                    if (AgVal.bool(((v_task)["status"]).agEq(AgVal.str("needs-you")))).isTruthy {
                        v_needsYou = (v_needsYou).agAdd(AgVal.num(1))
                    }
                }
            }
            return AgVal.dict(["running": v_running, "needsYou": v_needsYou])
        }).call([])
        let v_ticks: AgVal = (AgVal.makeFn { _args in
            let v_step: AgVal = (v_windowMinutes).agDiv(AgVal.num(3))
            return AgVal.arr([AgVal.dict(["label": AgVal.str("-" + (v_windowMinutes).strVal + "m"), "min": (v_windowMinutes).agNeg]), AgVal.dict(["label": AgVal.str("-" + (AgVal.mathCall("round", [(v_step).agMul(AgVal.num(2))])).strVal + "m"), "min": ((v_step).agNeg).agMul(AgVal.num(2))]), AgVal.dict(["label": AgVal.str("-" + (AgVal.mathCall("round", [v_step])).strVal + "m"), "min": (v_step).agNeg]), AgVal.dict(["label": AgVal.str("Now"), "min": AgVal.num(0)])])
        }).call([])
        let v_toPct: AgVal = AgVal.makeFn { _args in
            let v_min: AgVal = (0 < _args.count ? _args[0] : AgVal.null)
            let v_clamped: AgVal = AgVal.mathCall("max", [(v_windowMinutes).agNeg, AgVal.mathCall("min", [AgVal.num(0), v_min])])
            return (AgVal.num(2)).agAdd((((v_clamped).agAdd(v_windowMinutes)).agDiv(v_windowMinutes)).agMul(AgVal.num(94)))
        }
        let v_nowPct: AgVal = (v_toPct).call([AgVal.num(0)])
        let v_handleGridPointerMove: AgVal = AgVal.makeFn { _args in
            let v_e: AgVal = (0 < _args.count ? _args[0] : AgVal.null)
            let v_rect: AgVal = (AgentLanesView._agTargetElement(refSizes["gridRef"])).agInvoke("getBoundingClientRect", [])
            if ((v_rect).agNot).isTruthy {
                return AgVal.null
            }
            let v_trackX: AgVal = (((v_e)["clientX"]).agSub((v_rect)["left"])).agSub(AgentLanesView.m_LABEL_COL_W)
            let v_trackW: AgVal = ((v_rect)["width"]).agSub(AgentLanesView.m_LABEL_COL_W)
            if (((AgVal.bool((v_trackW).agLte(AgVal.num(0)))).agOr(AgVal.bool((v_trackX).agLt(AgVal.num(0))))).agOr(AgVal.bool((v_trackX).agGt(v_trackW)))).isTruthy {
                _ = ({ () -> AgVal in s_scrubPct = _agResolveNext(s_scrubPct, AgVal.null); return .null })()
                return AgVal.null
            }
            let v_pct: AgVal = ((v_trackX).agDiv(v_trackW)).agMul(AgVal.num(100))
            _ = ({ () -> AgVal in s_scrubPct = _agResolveNext(s_scrubPct, AgVal.mathCall("max", [AgVal.num(2), AgVal.mathCall("min", [AgVal.num(96), v_pct])])); return .null })()
            return AgVal.null
        }
        let v_scrubOffsetMin: AgVal = ((AgVal.bool(!(s_scrubPct).agEq(AgVal.null))).isTruthy ? (((((v_smoothScrubPct).agSub(AgVal.num(2))).agDiv(AgVal.num(94))).agMul(v_windowMinutes)).agSub(v_windowMinutes)) : (AgVal.null))
        return ["controlledLanes": v_controlledLanes, "controlledWindowMinutes": v_controlledWindowMinutes, "onWindowChange": v_onWindowChange, "onSelectTask": v_onSelectTask, "onResolveTask": v_onResolveTask, "title": v_title, "class\u{004E}ame": v_clsName, "lanes": v_lanes, "windowMinutes": v_windowMinutes, "smoothScrubPct": v_smoothScrubPct, "summary": v_summary, "ticks": v_ticks, "toPct": v_toPct, "nowPct": v_nowPct, "handleGridPointerMove": v_handleGridPointerMove, "scrubOffsetMin": v_scrubOffsetMin]
    }

    private func renderContent() -> AnyView {
        let _env = buildScope()
        let v_controlledLanes: AgVal = _env["controlledLanes"] ?? .null
        let v_controlledWindowMinutes: AgVal = _env["controlledWindowMinutes"] ?? .null
        let v_onWindowChange: AgVal = _env["onWindowChange"] ?? .null
        let v_onSelectTask: AgVal = _env["onSelectTask"] ?? .null
        let v_onResolveTask: AgVal = _env["onResolveTask"] ?? .null
        let v_title: AgVal = _env["title"] ?? .null
        let v_clsName: AgVal = _env["class\u{004E}ame"] ?? .null
        let v_lanes: AgVal = _env["lanes"] ?? .null
        let v_windowMinutes: AgVal = _env["windowMinutes"] ?? .null
        let v_smoothScrubPct: AgVal = _env["smoothScrubPct"] ?? .null
        let v_summary: AgVal = _env["summary"] ?? .null
        let v_ticks: AgVal = _env["ticks"] ?? .null
        let v_toPct: AgVal = _env["toPct"] ?? .null
        let v_nowPct: AgVal = _env["nowPct"] ?? .null
        let v_handleGridPointerMove: AgVal = _env["handleGridPointerMove"] ?? .null
        let v_scrubOffsetMin: AgVal = _env["scrubOffsetMin"] ?? .null
        return AnyView(
        Group {
            ({ () -> AnyView in
                let _sub = VStack(alignment: .leading, spacing: 0) {
                    ({ () -> AnyView in
                        let _sub = HStack(alignment: .center, spacing: 8) {
                            ({ () -> AnyView in
                                let _sub = HStack(alignment: .center, spacing: 8) {
                                    HStack(alignment: .center, spacing: 6) {
                                        AgLucideIcon(paths: AgentLanesView._agIcons["Activity"] ?? [], size: 14, color: AgentUI.ColorToken.fgMuted)
                                        AgentLanesView._agRenderVal(v_title)
                                        .font(.system(size: 13, weight: .medium))
                                        .foregroundStyle(AgentUI.ColorToken.fg)
                                    }
                                    Text("·")
                                    .font(.system(size: 13, weight: .regular))
                                    .foregroundStyle(AgentUI.ColorToken.fgSubtle)
                                    HStack(alignment: .firstTextBaseline, spacing: 3) {
                                        Text(verbatim: ([((v_summary)["running"]).strVal, (AgVal.str(" running")).strVal] as [String]).joined())
                                        .font(.system(size: 12, weight: .regular))
                                        .foregroundStyle(Color(.sRGB, red: 0.0078, green: 0.5176, blue: 0.7804, opacity: 1.0000))
                                        .monospacedDigit()
                                        .contentTransition(.numericText())
                                        .animation(AgentUI.Motion.snappy, value: ((v_summary)["running"]).doubleVal)
                                    }
                                    ({ () -> AnyView in
                                        if (AgVal.bool(((v_summary)["needsYou"]).agGt(AgVal.num(0)))).isTruthy {
                                            return AnyView(Group {
                                                Text("·")
                                                .font(.system(size: 13, weight: .regular))
                                                .foregroundStyle(AgentUI.ColorToken.fgSubtle)
                                                HStack(alignment: .firstTextBaseline, spacing: 3) {
                                                    Text(verbatim: ([((v_summary)["needsYou"]).strVal, (AgVal.str(" needs you")).strVal] as [String]).joined())
                                                    .font(.system(size: 12, weight: .regular))
                                                    .foregroundStyle(Color(.sRGB, red: 0.8510, green: 0.4667, blue: 0.0235, opacity: 1.0000))
                                                    .monospacedDigit()
                                                    .contentTransition(.numericText())
                                                    .animation(AgentUI.Motion.snappy, value: ((v_summary)["needsYou"]).doubleVal)
                                                }
                                            })
                                        }
                                        return AnyView(EmptyView())
                                    })()
                                }
                                return AnyView(_sub)
                            })()
                            Spacer(minLength: 8)
                            ({ () -> AnyView in
                                let _sub = HStack(alignment: .center, spacing: 0) {
                                    ForEach(Array((AgentLanesView.m_WINDOWS).agItems.enumerated()), id: \.offset) { _fi5, _fe6 in
                                        ({ () -> AnyView in
                                            let _fa7: [AgVal] = [_fe6, .num(Double(_fi5))]
                                            let v_win: AgVal = (0 < _fa7.count ? _fa7[0] : AgVal.null)
                                            let v_active: AgVal = AgVal.bool((v_win).agEq(v_windowMinutes))
                                            return AnyView(({ () -> AnyView in
                                                let _sub = Button(action: { withAnimation(AgentUI.Motion.snappy) { _ = (AgVal.makeFn { _args in
                                                            if (AgVal.bool((v_controlledWindowMinutes).agEq(AgVal.null))).isTruthy {
                                                                _ = ({ () -> AgVal in s_internalWindowMinutes = _agResolveNext(s_internalWindowMinutes, v_win); return .null })()
                                                            }
                                                            _ = (v_onWindowChange).call([v_win])
                                                            return AgVal.null
                                                        }).call([AgentLanesView._agMakePointerEvent(.zero, size: nil)]) } }) {
                                                    HStack(alignment: .center, spacing: 0) {
                                                        ({ () -> AnyView in
                                                            if (v_active).isTruthy {
                                                                return AnyView(Rectangle().fill(AgentUI.ColorToken.surface)
                                                                .background(RoundedRectangle(cornerRadius: 6, style: .continuous).fill(AgentUI.ColorToken.surface))
                                                                .overlay(RoundedRectangle(cornerRadius: 6, style: .continuous).strokeBorder(AgentUI.ColorToken.hairline, lineWidth: 0.5)))
                                                            }
                                                            return AnyView(EmptyView())
                                                        })()
                                                        ({ () -> AnyView in
                                                            if (AgVal.bool((v_win).agEq(AgVal.num(60)))).isTruthy {
                                                                return AnyView(AgentLanesView._agRenderVal(AgVal.str("1h"))
                                                                .font(.system(size: 12.5, weight: .medium))
                                                                .monospacedDigit()
                                                                .foregroundStyle(AgentUI.ColorToken.fgSubtle))
                                                            } else {
                                                                return AnyView(AgentLanesView._agRenderVal(AgVal.str((v_win).strVal + "m"))
                                                                .font(.system(size: 12.5, weight: .medium))
                                                                .monospacedDigit()
                                                                .foregroundStyle(AgentUI.ColorToken.fgSubtle))
                                                            }
                                                        })()
                                                    }
                                                    .padding(EdgeInsets(top: 2, leading: 10, bottom: 2, trailing: 10))
                                                    .modifier(_AgDynamicTwModifier(cls: (AgentLanesView._agCn([AgVal.str("font-mono-num relative z-10 cursor-pointer rounded-[6px] px-2.5 py-0.5 font-medium transition-colors"), ((v_active).isTruthy ? (AgVal.str("text-[var(--fg)]")) : (AgVal.str("text-[var(--fg-subtle)] hover:text-[var(--fg-muted)]")))])).strVal, cornerRadius: 6))
                                                }
                                                .buttonStyle(.plain)
                                                return AnyView(_sub)
                                            })())
                                        })()
                                    }
                                }
                                .padding(EdgeInsets(top: 2, leading: 2, bottom: 2, trailing: 2))
                                .background(RoundedRectangle(cornerRadius: 8, style: .continuous).fill(AgentUI.ColorToken.surfaceSubtle))
                                .overlay(RoundedRectangle(cornerRadius: 8, style: .continuous).strokeBorder(AgentUI.ColorToken.hairline, lineWidth: 0.5))
                                return AnyView(_sub)
                            })()
                        }
                        .padding(EdgeInsets(top: 0, leading: 0, bottom: 16, trailing: 0))
                        return AnyView(_sub)
                    })()
                    ({ () -> AnyView in
                        let _sub = VStack(alignment: .leading, spacing: 0) {
                            ({ () -> AnyView in
                                let _sub = VStack(alignment: .leading, spacing: 0) {
                                    ({ () -> AnyView in
                                        let _sub = HStack(alignment: .center, spacing: 0) {
                                            Text(verbatim: ((["Last ", (((AgVal.bool((v_windowMinutes).agEq(AgVal.num(60)))).isTruthy ? (AgVal.str("1h")) : (AgVal.str((v_windowMinutes).strVal + "m")))).strVal, " "] as [String]).joined()).trimmingCharacters(in: .whitespaces))
                                            .font(.system(size: 11, weight: .regular))
                                            .foregroundStyle(AgentUI.ColorToken.fgSubtle)
                                            .padding(EdgeInsets(top: 0, leading: 0, bottom: 0, trailing: 12))
                                            .frame(width: 144)
                                            .fixedSize(horizontal: true, vertical: false)
                                            ({ () -> AnyView in
                                                let _sub = VStack(alignment: .leading, spacing: 0) {
                                                    ForEach(Array((v_ticks).agItems.enumerated()), id: \.offset) { _fi8, _fe9 in
                                                        ({ () -> AnyView in
                                                            let _fa10: [AgVal] = [_fe9, .num(Double(_fi8))]
                                                            let v_tick: AgVal = (0 < _fa10.count ? _fa10[0] : AgVal.null)
                                                            let v_left: AgVal = (v_toPct).call([(v_tick)["min"]])
                                                            let v_isNow: AgVal = AgVal.bool(((v_tick)["min"]).agEq(AgVal.num(0)))
                                                            return AnyView(({ () -> AnyView in
                                                                let _sub = HStack(alignment: .firstTextBaseline, spacing: 3) {
                                                                    AgentLanesView._agRenderVal((v_tick)["label"])
                                                                    .font(.system(size: 10.5, weight: .medium))
                                                                    .monospacedDigit()
                                                                    .foregroundStyle(AgentUI.ColorToken.fgSubtle)
                                                                }
                                                                .modifier(_AgDynamicTwModifier(cls: (AgentLanesView._agCn([AgVal.str("font-mono-num absolute top-0 -translate-x-1/2 text-[10.5px] transition-opacity duration-150"), ((v_isNow).isTruthy ? (AgVal.str("font-medium text-sky-600 dark:text-sky-400")) : (AgVal.str("text-[var(--fg-subtle)]"))), ((AgVal.bool(!(s_scrubPct).agEq(AgVal.null))).agAnd(AgVal.bool((AgVal.mathCall("abs", [(v_smoothScrubPct).agSub(v_left)])).agLt(AgVal.num(11))))).agAnd(AgVal.str("opacity-20"))])).strVal, cornerRadius: 0))
                                                                .opacity(0.2)
                                                                return AnyView(_sub)
                                                            })())
                                                        })()
                                                    }
                                                    ({ () -> AnyView in
                                                        if ((AgVal.bool(!(s_scrubPct).agEq(AgVal.null))).agAnd(AgVal.bool(!(v_scrubOffsetMin).agEq(AgVal.null)))).isTruthy {
                                                            return AnyView(({ () -> AnyView in
                                                                let _sub = HStack(alignment: .firstTextBaseline, spacing: 3) {
                                                                    AgentLanesView._agRenderVal((AgentLanesView.m_formatOffsetLabel).call([v_scrubOffsetMin]))
                                                                    .font(.system(size: 10, weight: .medium))
                                                                    .monospacedDigit()
                                                                    .foregroundStyle(Color(.sRGB, red: 1.0000, green: 1.0000, blue: 1.0000, opacity: 1.0000))
                                                                }
                                                                .padding(EdgeInsets(top: 1, leading: 6, bottom: 1, trailing: 6))
                                                                .background(RoundedRectangle(cornerRadius: 5, style: .continuous).fill(Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 1.0000)))
                                                                .allowsHitTesting(false)
                                                                return AnyView(_sub)
                                                            })())
                                                        }
                                                        return AnyView(EmptyView())
                                                    })()
                                                }
                                                .frame(height: 20)
                                                .frame(maxWidth: .infinity, alignment: .leading)
                                                return AnyView(_sub)
                                            })()
                                        }
                                        .padding(EdgeInsets(top: 0, leading: 0, bottom: 8, trailing: 0))
                                        return AnyView(_sub)
                                    })()
                                    ({ () -> AnyView in
                                        let _sub = ZStack(alignment: .topLeading) {
                                            VStack(alignment: .leading, spacing: 0) {
                                                ForEach(Array((v_lanes).agItems.enumerated()), id: \.offset) { _fi11, _fe12 in
                                                    ({ () -> AnyView in
                                                        let _fa13: [AgVal] = [_fe12, .num(Double(_fi11))]
                                                        let v_lane: AgVal = (0 < _fa13.count ? _fa13[0] : AgVal.null)
                                                        let v_hasRunning: AgVal = ((v_lane)["tasks"]).agInvoke("some", [AgVal.makeFn { _args in
                                                            let v_t: AgVal = (0 < _args.count ? _args[0] : AgVal.null)
                                                            return AgVal.bool(((v_t)["status"]).agEq(AgVal.str("running")))
                                                        }])
                                                        let v_hasNeedsYou: AgVal = ((v_lane)["tasks"]).agInvoke("some", [AgVal.makeFn { _args in
                                                            let v_t: AgVal = (0 < _args.count ? _args[0] : AgVal.null)
                                                            return AgVal.bool(((v_t)["status"]).agEq(AgVal.str("needs-you")))
                                                        }])
                                                        let v_isIdle: AgVal = ((v_hasRunning).agNot).agAnd((v_hasNeedsYou).agNot)
                                                        return AnyView(({ () -> AnyView in
                                                            let _sub = HStack(alignment: .center, spacing: 0) {
                                                                ({ () -> AnyView in
                                                                    let _sub = VStack(alignment: .leading, spacing: 0) {
                                                                        ({ () -> AnyView in
                                                                            let _sub = HStack(alignment: .center, spacing: 6) {
                                                                                HStack(alignment: .firstTextBaseline, spacing: 3) {
                                                                                    AgentLanesView._agRenderVal((v_lane)["name"])
                                                                                    .font(.system(size: 12.5, weight: .medium))
                                                                                    .lineLimit(1)
                                                                                    .truncationMode(.tail)
                                                                                    .foregroundStyle(AgentUI.ColorToken.fg)
                                                                                }
                                                                                Spacer(minLength: 6)
                                                                                ({ () -> AnyView in
                                                                                    if (v_hasNeedsYou).isTruthy {
                                                                                        return AnyView(Text("Needs you")
                                                                                        .font(.system(size: 9.5, weight: .medium))
                                                                                        .foregroundStyle(Color(.sRGB, red: 0.7059, green: 0.3255, blue: 0.0353, opacity: 1.0000))
                                                                                        .padding(EdgeInsets(top: 1, leading: 6, bottom: 1, trailing: 6))
                                                                                        .fixedSize(horizontal: true, vertical: false)
                                                                                        .background(RoundedRectangle(cornerRadius: 999, style: .continuous).fill(Color(.sRGB, red: 0.9608, green: 0.6196, blue: 0.0431, opacity: 0.1200))))
                                                                                    } else {
                                                                                        return AnyView(({ () -> AnyView in
                                                                                            if (v_isIdle).isTruthy {
                                                                                                return AnyView(Text("Idle")
                                                                                                .font(.system(size: 10, weight: .regular))
                                                                                                .foregroundStyle(AgentUI.ColorToken.fgSubtle)
                                                                                                .fixedSize(horizontal: true, vertical: false))
                                                                                            } else {
                                                                                                return AnyView(EmptyView())
                                                                                            }
                                                                                        })())
                                                                                    }
                                                                                })()
                                                                            }
                                                                            return AnyView(_sub)
                                                                        })()
                                                                        VStack(alignment: .leading, spacing: 0) {
                                                                            AgentLanesView._agRenderVal((v_lane)["model"])
                                                                            .font(.system(size: 10.5, weight: .regular))
                                                                            .lineLimit(1)
                                                                            .truncationMode(.tail)
                                                                            .foregroundStyle(AgentUI.ColorToken.fgSubtle)
                                                                        }
                                                                        .padding(EdgeInsets(top: 2, leading: 0, bottom: 0, trailing: 0))
                                                                    }
                                                                    .padding(EdgeInsets(top: 8, leading: 12, bottom: 8, trailing: 12))
                                                                    .frame(width: 144)
                                                                    .fixedSize(horizontal: true, vertical: false)
                                                                    .overlay(RoundedRectangle(cornerRadius: 0, style: .continuous).strokeBorder(AgentUI.ColorToken.hairline, lineWidth: 1))
                                                                    return AnyView(_sub)
                                                                })()
                                                                ({ () -> AnyView in
                                                                    let _sub = VStack(alignment: .leading, spacing: 0) {
                                                                        ForEach(Array(((v_lane)["tasks"]).agItems.enumerated()), id: \.offset) { _fi14, _fe15 in
                                                                            ({ () -> AnyView in
                                                                                let _fa16: [AgVal] = [_fe15, .num(Double(_fi14))]
                                                                                let v_task: AgVal = (0 < _fa16.count ? _fa16[0] : AgVal.null)
                                                                                if (AgVal.bool(((v_task)["endMin"]).agLt((v_windowMinutes).agNeg))).isTruthy {
                                                                                    return AnyView(EmptyView())
                                                                                }
                                                                                let v_startPct: AgVal = (v_toPct).call([(v_task)["startMin"]])
                                                                                let v_endPct: AgVal = ((AgVal.bool(((v_task)["status"]).agEq(AgVal.str("running")))).isTruthy ? (v_nowPct) : ((v_toPct).call([(v_task)["endMin"]])))
                                                                                let v_widthPct: AgVal = AgVal.mathCall("max", [AgVal.num(8), (v_endPct).agSub(v_startPct)])
                                                                                let v_isSelected: AgVal = AgVal.bool((((s_selected)["task"])["id"]).agEq((v_task)["id"]))
                                                                                let v_durMin: AgVal = AgVal.mathCall("max", [AgVal.num(1), AgVal.mathCall("round", [((v_task)["endMin"]).agSub((v_task)["startMin"])])])
                                                                                let v_barCls: AgVal = ((AgVal.bool(((v_task)["status"]).agEq(AgVal.str("running")))).isTruthy ? (AgVal.str("border-sky-500/20 bg-sky-500/[0.08] text-sky-900 dark:border-sky-400/25 dark:bg-sky-400/[0.12] dark:text-sky-100")) : (((AgVal.bool(((v_task)["status"]).agEq(AgVal.str("needs-you")))).isTruthy ? (AgVal.str("border-amber-500/30 bg-amber-500/[0.1] text-amber-950 dark:border-amber-400/30 dark:bg-amber-400/[0.12] dark:text-amber-100")) : (((AgVal.bool(((v_task)["status"]).agEq(AgVal.str("failed")))).isTruthy ? (AgVal.str("border-rose-500/25 bg-rose-500/[0.08] text-rose-900 dark:border-rose-400/30 dark:text-rose-100")) : (AgVal.str("border-[var(--hairline)] bg-[var(--surface)] text-[var(--fg)]")))))))
                                                                                return AnyView(Group {
                                                                                    ({ () -> AnyView in
                                                                                        let _sub = Button(action: { withAnimation(AgentUI.Motion.snappy) { _ = (AgVal.makeFn { _args in
                                                                                                    _ = ({ () -> AgVal in s_selected = _agResolveNext(s_selected, AgVal.makeFn { _args in
                                                                                                            let v_prev: AgVal = (0 < _args.count ? _args[0] : AgVal.null)
                                                                                                            return ((AgVal.bool((((v_prev)["task"])["id"]).agEq((v_task)["id"]))).isTruthy ? (AgVal.null) : (AgVal.dict(["lane": v_lane, "task": v_task])))
                                                                                                        }); return .null })()
                                                                                                    _ = (v_onSelectTask).call([v_lane, v_task])
                                                                                                    return AgVal.null
                                                                                                }).call([AgentLanesView._agMakePointerEvent(.zero, size: nil)]) } }) {
                                                                                            HStack(alignment: .center, spacing: 6) {
                                                                                                ({ () -> AnyView in
                                                                                                    if (AgVal.bool(((v_task)["status"]).agEq(AgVal.str("running")))).isTruthy {
                                                                                                        return AnyView(Rectangle().fill(Color.clear)
                                                                                                        .allowsHitTesting(false))
                                                                                                    }
                                                                                                    return AnyView(EmptyView())
                                                                                                })()
                                                                                                ({ () -> AnyView in
                                                                                                    if (AgVal.bool(((v_task)["status"]).agEq(AgVal.str("running")))).isTruthy {
                                                                                                        return AnyView(AgentRaySpinner(size: (AgVal.num(14)).cgFloat, color: AgentUI.ColorToken.blue)
                                                                                                        .frame(width: 10)
                                                                                                        .frame(height: 10)
                                                                                                        .fixedSize(horizontal: true, vertical: false))
                                                                                                    } else {
                                                                                                        return AnyView(({ () -> AnyView in
                                                                                                            if (AgVal.bool(((v_task)["status"]).agEq(AgVal.str("needs-you")))).isTruthy {
                                                                                                                return AnyView(AgLucideIcon(paths: AgentLanesView._agIcons["Bell"] ?? [], size: 10, color: Color(.sRGB, red: 0.8510, green: 0.4667, blue: 0.0235, opacity: 1.0000)))
                                                                                                            } else {
                                                                                                                return AnyView(({ () -> AnyView in
                                                                                                                    if (AgVal.bool(((v_task)["status"]).agEq(AgVal.str("failed")))).isTruthy {
                                                                                                                        return AnyView(AgLucideIcon(paths: AgentLanesView._agIcons["AlertTriangle"] ?? [], size: 10, color: Color(.sRGB, red: 0.9569, green: 0.2471, blue: 0.3686, opacity: 1.0000)))
                                                                                                                    } else {
                                                                                                                        return AnyView(_AgToolBadgeClusterView(tools: (((v_task)["tools"]).agInvoke("slice", [AgVal.num(0), AgVal.num(1)])).agItems.map { $0.strVal }, iconMap: AgentLanesView._agIcons))
                                                                                                                    }
                                                                                                                })())
                                                                                                            }
                                                                                                        })())
                                                                                                    }
                                                                                                })()
                                                                                                HStack(alignment: .firstTextBaseline, spacing: 3) {
                                                                                                    AgentLanesView._agRenderVal((v_task)["title"])
                                                                                                    .font(.system(size: 11.5, weight: .medium))
                                                                                                    .lineLimit(1)
                                                                                                    .truncationMode(.tail)
                                                                                                }
                                                                                            }
                                                                                            .padding(EdgeInsets(top: 0, leading: 8, bottom: 0, trailing: 8))
                                                                                            .frame(height: 30)
                                                                                            .overlay(RoundedRectangle(cornerRadius: 6, style: .continuous).strokeBorder(AgentUI.ColorToken.hairline, lineWidth: 1))
                                                                                            .clipShape(RoundedRectangle(cornerRadius: 6, style: .continuous))
                                                                                            .modifier(_AgDynamicTwModifier(cls: (AgentLanesView._agCn([AgVal.str("group absolute top-1/2 flex h-[30px] -translate-y-1/2 cursor-pointer items-center gap-1.5 overflow-hidden rounded-[6px] border px-2 text-left text-[11.5px] font-medium hover:z-20"), v_barCls, ((v_isSelected).isTruthy ? (AgVal.str("z-20 ring-2 ring-sky-500/35")) : (AgVal.str("z-[5]")))])).strVal, cornerRadius: 6))
                                                                                        }
                                                                                        .buttonStyle(.plain)
                                                                                        return AnyView(_sub)
                                                                                    })()
                                                                                }
                                                                                .help((AgVal.makeView { AnyView(({ () -> AnyView in
                                                                                        let _sub = HStack(alignment: .center, spacing: 6) {
                                                                                            HStack(alignment: .firstTextBaseline, spacing: 3) {
                                                                                                AgentLanesView._agRenderVal((v_task)["title"])
                                                                                            }
                                                                                            Text("·")
                                                                                            .opacity(0.55)
                                                                                            Text(verbatim: (([(v_durMin).strVal, "m"] as [String]).joined()).trimmingCharacters(in: .whitespaces))
                                                                                            .monospacedDigit()
                                                                                            .opacity(0.8)
                                                                                            ({ () -> AnyView in
                                                                                                if (AgVal.bool(!((v_task)["cost"]).agEq(AgVal.null))).isTruthy {
                                                                                                    return AnyView(Group {
                                                                                                        Text("·")
                                                                                                        .opacity(0.55)
                                                                                                        HStack(alignment: .firstTextBaseline, spacing: 3) {
                                                                                                            AgentLanesView._agRenderVal(AgentLanesView._agDefaultFormatCost((v_task)["cost"]))
                                                                                                            .monospacedDigit()
                                                                                                        }
                                                                                                        .opacity(0.8)
                                                                                                    })
                                                                                                }
                                                                                                return AnyView(EmptyView())
                                                                                            })()
                                                                                        }
                                                                                        return AnyView(_sub)
                                                                                    })()) }).strVal))
                                                                            })()
                                                                        }
                                                                    }
                                                                    .frame(height: 54)
                                                                    .frame(maxWidth: .infinity, alignment: .leading)
                                                                    .clipped()
                                                                    return AnyView(_sub)
                                                                })()
                                                            }
                                                            .frame(minHeight: 54)
                                                            return AnyView(_sub)
                                                        })())
                                                    })()
                                                }
                                            }
                                            ({ () -> AnyView in
                                                let _sub = VStack(alignment: .leading, spacing: 0) {
                                                    ForEach(Array((v_ticks).agItems.enumerated()), id: \.offset) { _fi17, _fe18 in
                                                        ({ () -> AnyView in
                                                            let _fa19: [AgVal] = [_fe18, .num(Double(_fi17))]
                                                            let v_tick: AgVal = (0 < _fa19.count ? _fa19[0] : AgVal.null)
                                                            let v_left: AgVal = (v_toPct).call([(v_tick)["min"]])
                                                            let v_isNow: AgVal = AgVal.bool(((v_tick)["min"]).agEq(AgVal.num(0)))
                                                            return AnyView(({ () -> AnyView in
                                                                let _sub = VStack(alignment: .leading, spacing: 0) {
                                                                    ({ () -> AnyView in
                                                                        if (v_isNow).isTruthy {
                                                                            return AnyView(Rectangle().fill(Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 1.0000))
                                                                            .frame(width: 7)
                                                                            .frame(height: 7)
                                                                            .background(RoundedRectangle(cornerRadius: 999, style: .continuous).fill(Color(.sRGB, red: 0.0549, green: 0.6471, blue: 0.9137, opacity: 1.0000))))
                                                                        }
                                                                        return AnyView(EmptyView())
                                                                    })()
                                                                }
                                                                .frame(width: 1.5)
                                                                .background(RoundedRectangle(cornerRadius: 0, style: .continuous).fill(Color(.sRGB, red: 0.2196, green: 0.7412, blue: 0.9725, opacity: 0.7500)))
                                                                .overlay(RoundedRectangle(cornerRadius: 0, style: .continuous).strokeBorder(AgentUI.ColorToken.hairline, lineWidth: 1))
                                                                .modifier(_AgDynamicTwModifier(cls: (((v_isNow).isTruthy ? (AgVal.str("absolute inset-y-0 z-10 w-[1.5px] bg-sky-400/75")) : (AgVal.str("absolute inset-y-0 border-l border-dashed border-[var(--hairline)]")))).strVal, cornerRadius: 0))
                                                                return AnyView(_sub)
                                                            })())
                                                        })()
                                                    }
                                                    ({ () -> AnyView in
                                                        if (AgVal.bool(!(s_scrubPct).agEq(AgVal.null))).isTruthy {
                                                            return AnyView(Rectangle().fill(Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 0.2000))
                                                            .frame(width: 1)
                                                            .background(RoundedRectangle(cornerRadius: 0, style: .continuous).fill(Color(.sRGB, red: 0.0941, green: 0.0941, blue: 0.1059, opacity: 0.2000))))
                                                        }
                                                        return AnyView(EmptyView())
                                                    })()
                                                }
                                                .allowsHitTesting(false)
                                                return AnyView(_sub)
                                            })()
                                            .padding(.leading, 144)
                                        }
                                        .surfaceInset(cornerRadius: AgentUI.Radius.inner, padding: EdgeInsets(top: 10, leading: 12, bottom: 10, trailing: 12))
                                        return AnyView(_sub)
                                    })()
                                }
                                .frame(minWidth: 540, alignment: .leading)
                                .background(GeometryReader { _g in Color.clear.onAppear { refSizes["gridRef"] = _g.size }.onChange(of: _g.size) { _, _ns in refSizes["gridRef"] = _ns } })
                                .contentShape(Rectangle())
                                .onContinuousHover { _phase in
                                    switch _phase {
                                    case .active(let _pt):
                                        withAnimation(Animation.interactiveSpring(response: 0.16, dampingFraction: 0.92)) {
                                            _ = (v_handleGridPointerMove).call([AgentLanesView._agMakePointerEvent(_pt, size: refSizes["gridRef"])])
                                        }
                                    case .ended:
                                        withAnimation(Animation.interactiveSpring(response: 0.16, dampingFraction: 0.92)) {
                                            _ = (AgVal.makeFn { _args in
                                                return ({ () -> AgVal in s_scrubPct = _agResolveNext(s_scrubPct, AgVal.null); return .null })()
                                            }).call([AgentLanesView._agMakePointerEvent(.zero, size: refSizes["gridRef"])])
                                        }
                                    }
                                }
                                .gesture(DragGesture(minimumDistance: 0).onChanged { _v in
                                    withAnimation(Animation.interactiveSpring(response: 0.16, dampingFraction: 0.92)) {
                                        _ = (v_handleGridPointerMove).call([AgentLanesView._agMakePointerEvent(_v.location, size: refSizes["gridRef"])])
                                    }
                                }.onEnded { _v in
                                    withAnimation(AgentUI.Motion.snappy) {
                                        _ = _pointerDownActive.remove("gridRef")
                                        _ = (AgVal.makeFn { _args in
                                            return ({ () -> AgVal in s_scrubPct = _agResolveNext(s_scrubPct, AgVal.null); return .null })()
                                        }).call([AgentLanesView._agMakePointerEvent(_v.location, size: refSizes["gridRef"])])
                                    }
                                })
                                return AnyView(_sub)
                            })()
                        }
                        return AnyView(_sub)
                    })()
                    ({ () -> AnyView in
                        if (AgVal.bool((s_selected).isTruthy)).isTruthy {
                            return AnyView(VStack(alignment: .leading, spacing: 0) {
                                ({ () -> AnyView in
                                    if (s_selected).isTruthy {
                                        return AnyView(({ () -> AnyView in
                                            let _sub = HStack(alignment: .center, spacing: 12) {
                                                ({ () -> AnyView in
                                                    let _sub = HStack(alignment: .center, spacing: 10) {
                                                        _AgToolBadgeClusterView(tools: (((s_selected)["task"])["tools"]).agItems.map { $0.strVal }, iconMap: AgentLanesView._agIcons)
                                                        ({ () -> AnyView in
                                                            let _sub = VStack(alignment: .leading, spacing: 0) {
                                                                ({ () -> AnyView in
                                                                    let _sub = HStack(alignment: .center, spacing: 8) {
                                                                        HStack(alignment: .firstTextBaseline, spacing: 3) {
                                                                            AgentLanesView._agRenderVal(((s_selected)["task"])["title"])
                                                                            .font(.system(size: 12, weight: .medium))
                                                                            .foregroundStyle(AgentUI.ColorToken.fg)
                                                                        }
                                                                        Text(verbatim: (([(((s_selected)["lane"])["name"]).strVal, " · ", (((s_selected)["lane"])["model"]).strVal, " "] as [String]).joined()).trimmingCharacters(in: .whitespaces))
                                                                        .font(.system(size: 11, weight: .regular))
                                                                        .foregroundStyle(AgentUI.ColorToken.fgSubtle)
                                                                    }
                                                                    return AnyView(_sub)
                                                                })()
                                                                ({ () -> AnyView in
                                                                    let _sub = HStack(alignment: .center, spacing: 8) {
                                                                        ({ () -> AnyView in
                                                                            let _sub = HStack(alignment: .center, spacing: 4) {
                                                                                AgLucideIcon(paths: AgentLanesView._agIcons["Clock"] ?? [], size: 12, color: AgentUI.ColorToken.fgMuted)
                                                                                AgentLanesView._agRenderVal(AgVal.mathCall("max", [AgVal.num(1), AgVal.mathCall("round", [(((s_selected)["task"])["endMin"]).agSub(((s_selected)["task"])["startMin"])])]))
                                                                                .font(.system(size: 11, weight: .regular))
                                                                                .monospacedDigit()
                                                                                .foregroundStyle(AgentUI.ColorToken.fgMuted)
                                                                                Text("m")
                                                                                .font(.system(size: 11, weight: .regular))
                                                                                .monospacedDigit()
                                                                                .foregroundStyle(AgentUI.ColorToken.fgMuted)
                                                                            }
                                                                            return AnyView(_sub)
                                                                        })()
                                                                        ({ () -> AnyView in
                                                                            if (AgVal.bool(!(((s_selected)["task"])["cost"]).agEq(AgVal.null))).isTruthy {
                                                                                return AnyView(Group {
                                                                                    Text("·")
                                                                                    .font(.system(size: 11, weight: .regular))
                                                                                    .monospacedDigit()
                                                                                    .foregroundStyle(AgentUI.ColorToken.fgMuted)
                                                                                    Text(AgentLanesView._agFormatCurrency(((s_selected)["task"])["cost"], decimals: AgVal.num(2)))
                                                                                    .font(.system(size: 11, weight: .regular))
                                                                                    .foregroundStyle(AgentUI.ColorToken.fgMuted)
                                                                                    .monospacedDigit()
                                                                                    .contentTransition(.numericText())
                                                                                    .animation(AgentUI.Motion.snappy, value: (((s_selected)["task"])["cost"]).doubleVal)
                                                                                })
                                                                            }
                                                                            return AnyView(EmptyView())
                                                                        })()
                                                                        ({ () -> AnyView in
                                                                            if (((s_selected)["task"])["ask"]).isTruthy {
                                                                                return AnyView(Group {
                                                                                    Text("·")
                                                                                    .font(.system(size: 11, weight: .regular))
                                                                                    .monospacedDigit()
                                                                                    .foregroundStyle(AgentUI.ColorToken.fgMuted)
                                                                                    HStack(alignment: .firstTextBaseline, spacing: 3) {
                                                                                        AgentLanesView._agRenderVal(((s_selected)["task"])["ask"])
                                                                                        .font(.system(size: 11, weight: .regular))
                                                                                        .monospacedDigit()
                                                                                        .foregroundStyle(Color(.sRGB, red: 0.7059, green: 0.3255, blue: 0.0353, opacity: 1.0000))
                                                                                    }
                                                                                })
                                                                            } else {
                                                                                return AnyView(({ () -> AnyView in
                                                                                    if (((s_selected)["task"])["summary"]).isTruthy {
                                                                                        return AnyView(Group {
                                                                                            Text("·")
                                                                                            .font(.system(size: 11, weight: .regular))
                                                                                            .monospacedDigit()
                                                                                            .foregroundStyle(AgentUI.ColorToken.fgMuted)
                                                                                            HStack(alignment: .firstTextBaseline, spacing: 3) {
                                                                                                AgentLanesView._agRenderVal(((s_selected)["task"])["summary"])
                                                                                                .font(.system(size: 11, weight: .regular))
                                                                                                .monospacedDigit()
                                                                                                .foregroundStyle(AgentUI.ColorToken.fgMuted)
                                                                                            }
                                                                                        })
                                                                                    } else {
                                                                                        return AnyView(EmptyView())
                                                                                    }
                                                                                })())
                                                                            }
                                                                        })()
                                                                    }
                                                                    .padding(EdgeInsets(top: 2, leading: 0, bottom: 0, trailing: 0))
                                                                    return AnyView(_sub)
                                                                })()
                                                            }
                                                            return AnyView(_sub)
                                                        })()
                                                    }
                                                    return AnyView(_sub)
                                                })()
                                                Spacer(minLength: 12)
                                                ({ () -> AnyView in
                                                    let _sub = ZStack(alignment: .topLeading) {
                                                        HStack(alignment: .center, spacing: 6) {
                                                            ({ () -> AnyView in
                                                                if ((AgVal.bool((((s_selected)["task"])["status"]).agEq(AgVal.str("needs-you")))).agAnd((AgVal.bool((v_onResolveTask).isTruthy)).agOr(AgVal.bool((v_controlledLanes).agEq(AgVal.null))))).isTruthy {
                                                                    return AnyView(Button(action: { withAnimation(AgentUI.Motion.snappy) { _ = (AgVal.makeFn { _args in
                                                                                if (AgVal.bool((v_controlledLanes).agEq(AgVal.null))).isTruthy {
                                                                                    _ = ({ () -> AgVal in s_internalLanes = _agResolveNext(s_internalLanes, AgVal.makeFn { _args in
                                                                                            let v_prev: AgVal = (0 < _args.count ? _args[0] : AgVal.null)
                                                                                            return (v_prev).agInvoke("map", [AgVal.makeFn { _args in
                                                                                                let v_l: AgVal = (0 < _args.count ? _args[0] : AgVal.null)
                                                                                                return ((AgVal.bool(!((v_l)["id"]).agEq(((s_selected)["lane"])["id"]))).isTruthy ? (v_l) : (AgVal.buildDict([.spread(v_l), .pair(AgVal.str("tasks"), ((v_l)["tasks"]).agInvoke("map", [AgVal.makeFn { _args in
                                                                                                    let v_t: AgVal = (0 < _args.count ? _args[0] : AgVal.null)
                                                                                                    return ((AgVal.bool(((v_t)["id"]).agEq(((s_selected)["task"])["id"]))).isTruthy ? (AgVal.buildDict([.spread(v_t), .pair(AgVal.str("status"), AgVal.str("done")), .pair(AgVal.str("ask"), AgVal.null), .pair(AgVal.str("summary"), AgVal.str("Approved and verified with zero downtime."))])) : (v_t))
                                                                                                }]))])))
                                                                                            }])
                                                                                        }); return .null })()
                                                                                }
                                                                                _ = (v_onResolveTask).call([(s_selected)["lane"], (s_selected)["task"], AgVal.str("approve")])
                                                                                _ = ({ () -> AgVal in s_selected = _agResolveNext(s_selected, AgVal.null); return .null })()
                                                                                return AgVal.null
                                                                            }).call([AgentLanesView._agMakePointerEvent(.zero, size: nil)]) } }) {
                                                                        HStack(spacing: 5) {
                                                                            AgLucideIcon(paths: AgentLanesView._agIcons["Check"] ?? [], size: 12, color: AgentUI.ColorToken.fgMuted)
                                                                            Text("Approve & resume")
                                                                            .font(.system(size: 12, weight: .regular))
                                                                        }
                                                                    }
                                                                    .buttonStyle(AgentActionButtonStyle(variant: .primary, compact: true)))
                                                                }
                                                                return AnyView(EmptyView())
                                                            })()
                                                        }
                                                        ({ () -> AnyView in
                                                            let _sub = Button(action: { withAnimation(AgentUI.Motion.snappy) { _ = (AgVal.makeFn { _args in
                                                                        return ({ () -> AgVal in s_selected = _agResolveNext(s_selected, AgVal.null); return .null })()
                                                                    }).call([AgentLanesView._agMakePointerEvent(.zero, size: nil)]) } }) {
                                                                HStack(alignment: .center, spacing: 0) {
                                                                    AgLucideIcon(paths: AgentLanesView._agIcons["X"] ?? [], size: 14, color: AgentUI.ColorToken.fgSubtle)
                                                                }
                                                                .padding(EdgeInsets(top: 4, leading: 4, bottom: 4, trailing: 4))
                                                            }
                                                            .buttonStyle(.plain)
                                                            return AnyView(_sub)
                                                        })()
                                                    }
                                                    return AnyView(_sub)
                                                })()
                                            }
                                            .surfaceInset(cornerRadius: AgentUI.Radius.inner, padding: EdgeInsets(top: 10, leading: 14, bottom: 10, trailing: 14))
                                            return AnyView(_sub)
                                        })())
                                    }
                                    return AnyView(EmptyView())
                                })()
                            }
                            .clipped()
                            .transition(.opacity.combined(with: .move(edge: .top))))
                        }
                        return AnyView(EmptyView())
                    })()
                    .modifier(_AgDynamicTwModifier(cls: (((s_selected).isTruthy ? (AgVal.str("mt-3")) : (AgVal.str("mt-0")))).strVal, cornerRadius: 0))
                }
                .surfaceFrame(cornerRadius: AgentUI.Radius.frame, padding: EdgeInsets(top: 20, leading: 20, bottom: 20, trailing: 20))
                .modifier(_AgDynamicTwModifier(cls: (AgentLanesView._agCn([AgVal.str("surface-frame p-5"), v_clsName])).strVal, cornerRadius: 0))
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
        AgentLanesView()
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

