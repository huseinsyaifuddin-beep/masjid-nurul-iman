"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import type { Organization, OrganizationGroup } from "./organization-data";

type Bounds = { left: number; right: number; top: number; bottom: number; x: number; y: number };
type Lines = { width: number; height: number; paths: string[] };

function GroupCard({ group, prominent = false, path, titlePath }: { group: OrganizationGroup; prominent?: boolean; path?:string; titlePath?:string }) {
  return (
    <section className={`org-roster-card${prominent ? " org-roster-chair" : ""}`} data-cms-bindings={path?JSON.stringify([{path,kind:'context'}]):undefined}>
      <h3 data-cms-bindings={JSON.stringify([{path:titlePath||path+'.title',kind:'text'}])}>{group.title}</h3>
      {group.photoUrl&&<Image data-cms-bindings={path?JSON.stringify([{path:path+'.photoUrl',kind:'image'}]):undefined} className="org-group-photo" src={group.photoUrl} alt={group.title} width={300} height={200} unoptimized/>}
      {group.members.length > 0 && <ol className="org-roster-names">{group.members.map((name, index) => (
        <li key={index}><span className="org-roster-order" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span><span data-cms-bindings={path?JSON.stringify([{path:path+'.members.'+index,kind:'text'}]):undefined}>{name}</span></li>
      ))}</ol>}
    </section>
  );
}

export default function OrganizationChart({ organization }: { organization: Organization }) {
  const chartRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [lines, setLines] = useState<Lines>({ width: 1, height: 1, paths: [] });
  const isTakmir = organization.id === "takmir";

  useEffect(() => {
    const chart = chartRef.current;
    const scroll = scrollRef.current;
    if (!chart || !scroll) return;
    let cancelled = false;

    function measure() {
      if (cancelled || !chart) return;
      const origin = chart.getBoundingClientRect();
      const nodes = new Map<string, Bounds>();
      chart.querySelectorAll<HTMLElement>("[data-chart-node]").forEach((element) => {
        const r = element.getBoundingClientRect();
        nodes.set(element.dataset.chartNode!, { left: r.left - origin.left, right: r.right - origin.left, top: r.top - origin.top, bottom: r.bottom - origin.top, x: r.left - origin.left + r.width / 2, y: r.top - origin.top + r.height / 2 });
      });
      const paths: string[] = [];
      const vertical = (parent: string, child: string, bus?: number) => {
        const a = nodes.get(parent), b = nodes.get(child);
        if (!a || !b) return;
        const y = bus ?? (a.bottom + b.top) / 2;
        paths.push(`M ${a.x} ${a.bottom} V ${y} H ${b.x} V ${b.top}`);
      };
      const side = (parent: string, child: string) => {
        const a = nodes.get(parent), b = nodes.get(child);
        if (!a || !b) return;
        paths.push(`M ${a.x} ${a.bottom} V ${b.y} H ${b.x < a.x ? b.right : b.left}`);
      };
      const chair = nodes.get("chair");
      if (isTakmir) {
        vertical("protector", "advisor");
        vertical("advisor", "chair");
        for (const name of ["imam", "forum"]) {
          const node = nodes.get(name);
          if (chair && node) paths.push(`M ${node.x < chair.x ? chair.left : chair.right} ${chair.y} H ${node.x < chair.x ? node.right : node.left}`);
        }
        side("chair", "secretary");
        side("chair", "treasurer");
        side("chair", "deputy-0");
        side("chair", "deputy-1");
        const imam = nodes.get("imam"), firstDivision = nodes.get("division-0");
        if (imam && firstDivision) paths.push(`M ${imam.left} ${imam.y} H ${firstDivision.x} V ${firstDivision.top}`);
        vertical("deputy-0", "division-1");
        vertical("chair", "division-2", (nodes.get("division-2")?.top ?? 0) - 20);
        const bus = (nodes.get("division-3")?.top ?? 0) - 20;
        for (const i of [3, 4, 5]) vertical("deputy-1", `division-${i}`, bus);
      } else {
        side("chair", "secretary");
        side("chair", "treasurer");
        const deputyBus = (nodes.get("deputy-0")?.top ?? 0) - 22;
        for (let i = 0; i < 3; i++) {
          vertical("chair", `deputy-${i}`, deputyBus);
          const divisionBus = (nodes.get(`division-${i * 2}`)?.top ?? 0) - 20;
          vertical(`deputy-${i}`, `division-${i * 2}`, divisionBus);
          vertical(`deputy-${i}`, `division-${i * 2 + 1}`, divisionBus);
        }
        const members = nodes.get("members");
        if (members) {
          const bottom = Math.max(...Array.from({ length: 6 }, (_, i) => nodes.get(`division-${i}`)?.bottom ?? 0));
          for (let i = 0; i < 6; i++) vertical(`division-${i}`, "members", (bottom + members.top) / 2);
        }
      }
      setLines({ width: origin.width, height: origin.height, paths });
    }

    const chartObserver = new ResizeObserver(measure);
    chartObserver.observe(chart);
    const scrollObserver = new ResizeObserver(() => {
      scroll.scrollLeft = Math.max(0, (chart.scrollWidth - scroll.clientWidth) / 2);
    });
    scrollObserver.observe(scroll);
    measure();
    void document.fonts.ready.then(measure);
    return () => { cancelled = true; chartObserver.disconnect(); scrollObserver.disconnect(); };
  }, [isTakmir]);

  const base=`content.organizations.${isTakmir?0:1}`;
  const groupPath=(group:OrganizationGroup)=>{
    for(const key of ['chair','secretary','treasurer'] as const)if(group===organization[key])return base+'.'+key;
    for(const key of ['advisors','deputies','divisions'] as const){const index=organization[key].indexOf(group);if(index>=0)return base+'.'+key+'.'+index;}
    return undefined;
  };
  const card = (id: string, group: OrganizationGroup, className: string, prominent = false) => (
    <div data-chart-node={id} className={`org-chart-node ${className}`} key={id}><GroupCard path={groupPath(group)} titlePath={id==='forum'?base+'.forum':id==='members'?base+'.membersLabel':undefined} group={group} prominent={prominent} /></div>
  );

  return (
    <>
      <p className="org-chart-hint"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16M8 8l-4 4 4 4m8-8 4 4-4 4" /></svg>Geser ke samping untuk melihat bagan lengkap.</p>
      <div ref={scrollRef} className="org-chart-scroll" tabIndex={0} role="region" aria-label={`Bagan struktur ${organization.label}, dapat digeser mendatar`}>
        <div ref={chartRef} className={`org-chart org-chart--${organization.id}`}>
          <svg className="org-chart-lines" width="100%" height="100%" viewBox={`0 0 ${lines.width} ${lines.height}`} aria-hidden="true">
            <defs><marker id={`org-arrow-${organization.id}`} markerWidth="6" markerHeight="6" refX="5.5" refY="3" orient="auto"><path d="M0 0 6 3 0 6" fill="none" stroke="#6d8268" strokeWidth="1" /></marker></defs>
            {lines.paths.map((d, index) => <path key={index} d={d} fill="none" stroke="#6d8268" strokeWidth="1.25" markerEnd={`url(#org-arrow-${organization.id})`} vectorEffect="non-scaling-stroke" />)}
          </svg>
          {isTakmir && <>
            {card("protector", organization.advisors[0], "org-chart-protector")}
            {card("advisor", organization.advisors[1], "org-chart-advisor")}
            {card("imam", organization.advisors[2], "org-chart-imam")}
            {card("forum", { title: organization.forum!, members: [] }, "org-chart-forum")}
          </>}
          {card("chair", organization.chair, "org-chart-chair", true)}
          {card("secretary", organization.secretary, "org-chart-secretary")}
          {card("treasurer", organization.treasurer, "org-chart-treasurer")}
          {organization.deputies.map((group, index) => card(`deputy-${index}`, group, `org-chart-deputy org-chart-deputy-${index}`))}
          {organization.divisions.map((group, index) => (
            <div data-chart-node={`division-${index}`} className="org-chart-node org-chart-division" style={{ gridColumn: index + 1 } as CSSProperties} key={group.title}>
              <GroupCard path={base+'.divisions.'+index} group={group} />
            </div>
          ))}
          {organization.membersLabel && card("members", { title: organization.membersLabel, members: [] }, "org-chart-members")}
        </div>
      </div>
    </>
  );
}
