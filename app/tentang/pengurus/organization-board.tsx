"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { useContent } from "../../cms/provider";
import { usePageCopy } from "../../cms/page-copy";
import { organizations as defaultOrganizations } from "./organization-data";
import OrganizationChart from "./organization-chart";

export default function OrganizationBoard() {
  const visualCopy=usePageCopy("/tentang/pengurus");
  const organizations=useContent("organizations",defaultOrganizations);
  const [activeTab, setActiveTab] = useState(0);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const organization = organizations[activeTab];

  function handleTabKeys(event: KeyboardEvent<HTMLButtonElement>) {
    let next = activeTab;
    if (event.key === "ArrowRight") next = (activeTab + 1) % organizations.length;
    else if (event.key === "ArrowLeft") next = (activeTab - 1 + organizations.length) % organizations.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = organizations.length - 1;
    else return;
    event.preventDefault();
    setActiveTab(next);
    tabRefs.current[next]?.focus();
  }

  return (
    <>
      <div className="org-roster-tabs" role="tablist" aria-label="Pilih susunan pengurus">
        {organizations.map((item, index) => (
          <button type="button" role="tab" id={`org-tab-${item.id}`} aria-controls={`org-panel-${item.id}`} aria-selected={activeTab === index} tabIndex={activeTab === index ? 0 : -1} ref={(element) => { tabRefs.current[index] = element; }} key={item.id} onClick={() => setActiveTab(index)} onKeyDown={handleTabKeys}>
            <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              {item.id === "takmir" ? <><path d="M4 21V11l8-6 8 6v10M9 21v-7h6v7M2 21h20M12 5V2" /><path d="M11 2h3" /></> : <><circle cx="12" cy="7" r="3" /><path d="M6 21v-3a6 6 0 0 1 12 0v3M3 9a3 3 0 0 1 2 5M21 9a3 3 0 0 0-2 5M2 21v-2a4 4 0 0 1 3-4M22 21v-2a4 4 0 0 0-3-4" /></>}
            </svg>
            {item.label}
          </button>
        ))}
      </div>

      {organizations.map((item, index) => (
        <div key={item.id} role="tabpanel" id={`org-panel-${item.id}`} aria-labelledby={`org-tab-${item.id}`} hidden={activeTab !== index} tabIndex={0}>
          {activeTab === index && (
            <div className="org-roster-panel">
              <header className="org-roster-panel-heading"><div><span>SUSUNAN PENGURUS</span><h2 data-cms-bindings={JSON.stringify([{path:`content.organizations.${activeTab}.name`,kind:"text"}])}>{organization.name}</h2></div><span className="org-roster-period" data-cms-bindings={JSON.stringify([{path:'pageCopy./tentang/pengurus.text_period',kind:'text'}])}>{visualCopy.text_period}</span></header>

              <OrganizationChart organization={organization} />
            </div>
          )}
        </div>
      ))}
    </>
  );
}
