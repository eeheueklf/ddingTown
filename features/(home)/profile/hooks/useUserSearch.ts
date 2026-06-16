"use client"

import { useState, useEffect } from "react"
import { searchUsers, getUserProfileDetail, getUserVerificationHistory, type UserSearchResult, type UserProfileDetail, type VerificationHistoryEntry } from "../service/profileSearchService"
import { getPublicGoals, type GoalRow } from "../service/goalService"
import { getJobConfig } from "@/shared/service/job-config-service"
import type { FisherConfig } from "@/features/(fisher)/fisher/setting/service/fisher-simulator-service"
import type { MinerExpertConfig } from "@/features/(miner)/miner/setting/hooks/useMinerSimulator"
import type { FarmerConfig } from "@/features/(farmer)/farmer/setting/hooks/useFarmerSimulator"
import type { HunterConfig } from "@/features/(hunter)/hunter/setting/hooks/useHunterSimulator"

export function useUserSearch() {
  const [query, setQuery] = useState("")
  const [results, setResults] = useState<UserSearchResult[]>([])
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    if (!query.trim()) {
      setResults([])
      return
    }

    const timer = setTimeout(async () => {
      setIsLoading(true)
      try {
        const data = await searchUsers(query)
        setResults(data)
      } catch {
        setResults([])
      } finally {
        setIsLoading(false)
      }
    }, 250)

    return () => clearTimeout(timer)
  }, [query])

  return { query, setQuery, results, isLoading }
}

export function useUserProfile(userId: string | null) {
  const [profile, setProfile] = useState<UserProfileDetail | null>(null)
  const [isLoading, setIsLoading] = useState(!!userId)
  const [notFound, setNotFound] = useState(false)
  const [isPrivate, setIsPrivate] = useState(false)

  useEffect(() => {
    if (!userId) return
    setIsLoading(true)
    setNotFound(false)
    setIsPrivate(false)
    getUserProfileDetail(userId)
      .then((data) => {
        if (data === 'private') setIsPrivate(true)
        else if (!data) setNotFound(true)
        else setProfile(data)
      })
      .catch(() => setNotFound(true))
      .finally(() => setIsLoading(false))
  }, [userId])

  return { profile, isLoading, notFound, isPrivate }
}

export function usePublicFisherConfig(userId: string | null) {
  const [config, setConfig] = useState<FisherConfig | null>(null)
  const [isLoading, setIsLoading] = useState(!!userId)

  useEffect(() => {
    if (!userId) return
    setIsLoading(true)
    getJobConfig<FisherConfig>(userId, 'fisher')
      .then(setConfig)
      .catch(() => setConfig(null))
      .finally(() => setIsLoading(false))
  }, [userId])

  return { config, isLoading }
}

export function usePublicMinerConfig(userId: string | null) {
  const [config, setConfig] = useState<MinerExpertConfig | null>(null)
  const [isLoading, setIsLoading] = useState(!!userId)

  useEffect(() => {
    if (!userId) return
    setIsLoading(true)
    getJobConfig<MinerExpertConfig>(userId, 'miner')
      .then(setConfig)
      .catch(() => setConfig(null))
      .finally(() => setIsLoading(false))
  }, [userId])

  return { config, isLoading }
}

export function usePublicFarmerConfig(userId: string | null) {
  const [config, setConfig] = useState<FarmerConfig | null>(null)
  const [isLoading, setIsLoading] = useState(!!userId)

  useEffect(() => {
    if (!userId) return
    setIsLoading(true)
    getJobConfig<FarmerConfig>(userId, 'farmer')
      .then(setConfig)
      .catch(() => setConfig(null))
      .finally(() => setIsLoading(false))
  }, [userId])

  return { config, isLoading }
}

export function usePublicHunterConfig(userId: string | null) {
  const [config, setConfig] = useState<HunterConfig | null>(null)
  const [isLoading, setIsLoading] = useState(!!userId)

  useEffect(() => {
    if (!userId) return
    setIsLoading(true)
    getJobConfig<HunterConfig>(userId, 'hunter')
      .then(setConfig)
      .catch(() => setConfig(null))
      .finally(() => setIsLoading(false))
  }, [userId])

  return { config, isLoading }
}

export function usePublicGoals(userId: string | null) {
  const [goals, setGoals] = useState<GoalRow[]>([])

  useEffect(() => {
    if (!userId) return
    getPublicGoals(userId)
      .then(setGoals)
      .catch(() => setGoals([]))
  }, [userId])

  return { goals }
}

export function useVerificationHistory(userId: string | null) {
  const [history, setHistory] = useState<VerificationHistoryEntry[]>([])
  const [isLoading, setIsLoading] = useState(!!userId)

  useEffect(() => {
    if (!userId) return
    setIsLoading(true)
    getUserVerificationHistory(userId)
      .then(setHistory)
      .catch(() => setHistory([]))
      .finally(() => setIsLoading(false))
  }, [userId])

  return { history, isLoading }
}
