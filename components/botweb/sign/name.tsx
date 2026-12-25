"use client";

import { createContext, useContext, useState } from "react";

const Name = createContext<{ name: string; setName: (n: string) => void }>({ name: "", setName: () => {} });

/** The one thing the whole page shares: what the visitor's group is called. */
export function NameProvider({ children }: { children: React.ReactNode }) {
  const [name, setName] = useState("");
  return <Name.Provider value={{ name, setName }}>{children}</Name.Provider>;
}
export const useName = () => useContext(Name);
