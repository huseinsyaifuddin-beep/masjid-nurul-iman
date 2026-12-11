"use client";
import type { ReactNode } from "react";
import AccessGate from "../../backoffice/access";
import MemberWorkspace from "../../backoffice/member-workspace";
import "../../backoffice/backoffice.css";
export default function StockAccessBoundary({children}:{children:ReactNode}) {return <AccessGate>{access=>access.member.role==='super_admin'?children:<MemberWorkspace access={access}/>}</AccessGate>;}
