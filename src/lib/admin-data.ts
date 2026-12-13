import "server-only"
import { cache } from "react"
import { admin } from "@/lib/frappe"
import type { Me, Options } from "@/lib/types"

export const getMe = cache(() => admin<Me>("me"))
export const getOptions = cache(() => admin<Options>("options"))
