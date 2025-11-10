import React from 'react'
// import { createFileRoute } from '@tanstack/react-router'
// import { useSession } from '@/lib/auth-client'
// import TripMap from '@/components/planner/map'

// export const Route = createFileRoute('/(app)/_authenticated/planner')({
//   component: RouteComponent,
// })

// function RouteComponent() {
//   const { data } = useSession()
//   const user = data?.user

//   if (!user) {
//     return null
//   }

//   return (
//     <div className="px-4 py-6 w-full">
//       {/* Header */}
//       <div className="text-3xl font-bold text-center mt-2 mr-260">
//         {user.name}'s Planner
//       </div>

//       {/* Dropdown card (wide version) */}
//       <div className="w-11/12 mx-auto mt-8">
//         <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
//           <div className="mb-4">
//             <h3 className="text-lg font-semibold text-slate-900">
//               Select a Trip
//             </h3>
//             <p className="text-sm text-slate-500 mt-1">
//               Choose a trip to view and plan your itinerary
//             </p>
//           </div>

//           <div className="relative">
//             <select className="appearance-none w-full h-12 rounded-md border border-slate-100 bg-slate-50 px-4 pr-10 text-sm text-slate-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-sky-200 focus:border-sky-300">
//               <option>Select a trip</option>
//               <option>Summer Vacation</option>
//               <option>Business Trip</option>
//               <option>Weekend Getaway</option>
//             </select>

//             {/* Down arrow icon */}
//             <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center">
//               <svg
//                 className="w-5 h-5 text-slate-400"
//                 fill="none"
//                 stroke="currentColor"
//                 viewBox="0 0 24 24"
//                 aria-hidden="true"
//               >
//                 <path
//                   strokeLinecap="round"
//                   strokeLinejoin="round"
//                   strokeWidth={2}
//                   d="M19 9l-7 7-7-7"
//                 />
//               </svg>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   )
// }

import { createFileRoute } from '@tanstack/react-router'
import { useSession } from '@/lib/auth-client'
import Map from '@/components/planner/map'

export const Route = createFileRoute('/(app)/_authenticated/planner')({
  component: RouteComponent,
})

function RouteComponent() {
  const { data } = useSession()
  const user = data?.user

  if (!user) {
    return null
  }

  return (
    <div className="px-4 py-6 w-full">
      <div className="text-3xl font-bold text-center mt-2">
        {user.name}'s Planner
      </div>

      <div className="w-11/12 mx-auto mt-8">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4">
            <h3 className="text-lg font-semibold text-slate-900">
              Select a Trip
            </h3>
            <p className="text-sm text-slate-500 mt-1">
              Choose a trip to view and plan your itinerary
            </p>
          </div>

          <div className="relative">
            <select className="appearance-none w-full h-12 rounded-md border border-slate-100 bg-slate-50 px-4 pr-10 text-sm text-slate-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-sky-200 focus:border-sky-300">
              <option>Select a trip</option>
              <option>Summer Vacation</option>
              <option>Business Trip</option>
              <option>Weekend Getaway</option>
            </select>

            <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center">
              <svg
                className="w-5 h-5 text-slate-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </div>
          </div>
        </div>

        <div className="mt-8">
          <Map />
        </div>
      </div>
    </div>
  )
}

export default RouteComponent
