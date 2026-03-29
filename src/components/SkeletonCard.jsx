import React from 'react'

export function SkeletonLine({ w = 'w-full', h = 'h-3' }) {
  return <div className={`skeleton rounded-md ${w} ${h}`} />
}

export function SkeletonStatCard() {
  return (
    <div className="bento p-6 space-y-4" aria-hidden="true">
      <div className="flex items-start justify-between">
        <div className="space-y-2 flex-1">
          <SkeletonLine w="w-24" h="h-2.5" />
          <SkeletonLine w="w-16" h="h-8" />
        </div>
        <div className="skeleton w-12 h-12 rounded-xl" />
      </div>
      <SkeletonLine w="w-32" h="h-2.5" />
    </div>
  )
}

export function SkeletonRow() {
  return (
    <div className="flex items-center gap-3 p-3" aria-hidden="true">
      <div className="skeleton w-8 h-8 rounded-xl flex-shrink-0" />
      <div className="flex-1 space-y-2">
        <SkeletonLine w="w-3/4" h="h-2.5" />
        <SkeletonLine w="w-1/2" h="h-2" />
      </div>
      <SkeletonLine w="w-16" h="h-5" />
    </div>
  )
}

export function SkeletonChart() {
  return (
    <div className="h-64 flex items-end gap-2 px-2 pb-2" aria-hidden="true">
      {[60, 80, 45, 90, 55, 75, 65].map((h, i) => (
        <div key={i} className="skeleton flex-1 rounded-t-md" style={{ height: `${h}%` }} />
      ))}
    </div>
  )
}

export default function SkeletonDashboard() {
  return (
    <div className="space-y-6" role="status" aria-label="Loading dashboard">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {[...Array(4)].map((_, i) => <SkeletonStatCard key={i} />)}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bento p-6">
          <SkeletonLine w="w-40" h="h-4" />
          <div className="mt-6"><SkeletonChart /></div>
        </div>
        <div className="bento p-6 space-y-3">
          <SkeletonLine w="w-32" h="h-4" />
          {[...Array(5)].map((_, i) => <SkeletonRow key={i} />)}
        </div>
      </div>
    </div>
  )
}
