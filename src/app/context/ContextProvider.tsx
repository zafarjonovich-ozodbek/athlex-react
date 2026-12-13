import React, { ReactNode, useState } from "react";
import Cookies from "universal-cookie";
import { Member } from "../lib/types/member";
import { GlobalContext } from "../hooks/useGlobals";

const ContextProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [authMember, setAuthMember] = useState<Member | null>(() => {
    if (!new Cookies().get("accessToken")) {
      localStorage.removeItem("memberData");
      return null;
    }
    try {
      const savedMember = localStorage.getItem("memberData");
      return savedMember ? (JSON.parse(savedMember) as Member) : null;
    } catch {
      localStorage.removeItem("memberData");
      return null;
    }
  });
  const [orderBuilder, setOrderBuilder] = useState<Date>(new Date());

  return (
    <GlobalContext.Provider
      value={{ authMember, setAuthMember, orderBuilder, setOrderBuilder }}
    >
      {children}
    </GlobalContext.Provider>
  );
};

export default ContextProvider;
