import { useId, useRef } from 'react'
import { Link } from 'react-router-dom'
import {
  BookOpen, CalendarDays, CarFront, Clapperboard, ClipboardCheck, Cog, Droplets,
  Flag, Gauge, LayoutGrid, LogIn, Mouse, Newspaper, PanelsTopLeft, RotateCcw,
  ShieldCheck, SlidersHorizontal, Truck, Users, Warehouse, Wrench,
} from 'lucide-react'
import { guestMode } from '../../lib/access'
import RaceTrack from './RaceTrack'
import './hero.css'

const stops = [
  ['Explore','Follow builds from the first photo to the last modification.',[
    ['Feed','See posts from other enthusiasts.','', PanelsTopLeft],
    ['My Garage','Keep vehicle photos and modifications together.','/garage', Warehouse],
    ['Reels','Watch short vertical clips.','/reels', Clapperboard],
    ['News','Read automotive headlines and stories.','/news', Newspaper],
  ]],
  ['Community','Find people who share your taste in cars, bikes and racing.',[
    ['Motorsport','Follow races and join the discussion.','', Flag],
    ['Meetups','Find upcoming drives and local events.','/meetups', CalendarDays],
    ['Crews','Discover clubs and riding groups.','/crews', Users],
  ]],
  ['Marketplace','Look for your next vehicle or the part your build needs.',[
    ['Cars & bikes','Browse vehicle listings and asking prices.','?tab=vehicles', CarFront],
    ['Parts & mods','Find components and upgrades.','?tab=parts', Cog],
  ]],
  ['Knowledge','Look up a model or learn how to care for it.',[
    ['Specs database','Check engine and performance figures.','?tab=specs', Gauge],
    ['Guides','Read practical maintenance tips.','?tab=guides', BookOpen],
  ]],
  ['Services','Find specialists and request a quote.',[
    ['Repair & service','Find workshops for regular maintenance.','?service=repair', Wrench],
    ['Custom mods','Explore tuning and upgrade options.','?service=mods', SlidersHorizontal],
    ['Detailing','Find paint care and cleaning services.','?service=detailing', Droplets],
    ['PDI checks','Arrange a pre-delivery inspection.','?service=pdi', ClipboardCheck],
    ['Insurance','Browse vehicle coverage providers.','?service=insurance', ShieldCheck],
    ['Roadside assistance','Find towing and breakdown support.','?service=roadside', Truck],
  ]],
]

export default function HeroSection({guest=false}) {
  const root=useRef(null)
  const requiresLogin = guest && !guestMode
  const tourId = useId()

  function jump(index) {
    const target = root.current.querySelectorAll('section')[index]
    target.querySelector('h1, h2').focus({preventScroll:true})
    target.scrollIntoView({
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    })
  }

  return <div className="lap" ref={root}>
    <RaceTrack tour={root} controls={tourId}/>
    <div className="lap-copy" id={tourId}>
      <section>
        {guest && <header><i/>TORQUEGRID</header>}
        <div className="lap-label">Automotive community</div>
        <h1 tabIndex={-1}>YOUR <br/>MACHINE<span>.</span><br/><em>YOUR STORY</em></h1>
        <p>Showcase your build, meet other drivers and find the parts for your next upgrade.</p>
        <div className="lap-actions">
          <Link to={requiresLogin ? '/auth' : '/app/explore'}>
            {requiresLogin ? <LogIn aria-hidden size={18}/> : <LayoutGrid aria-hidden size={18}/>}
            {requiresLogin ? 'Sign in' : 'Explore feed'}
          </Link>
          <button onClick={()=>jump(1)}><Mouse aria-hidden size={18}/> Take the tour</button>
        </div>
      </section>
      {stops.map(([name,desc,links],i)=>
        <section key={name}>
          <div className="lap-label">Stop 0{i+1} / 0{stops.length}</div>
          <h2 tabIndex={-1}>{name}</h2>
          <p>{desc}</p>
          <nav className="lap-links" aria-label={name}>
            {links.map(([label,summary,path,Icon])=>
              <Link className="lap-row" key={label} onClick={event=>{
                if (!event.ctrlKey && !event.metaKey && !event.shiftKey) window.scrollTo({top:0,behavior:'instant'})
              }} to={'/app/'+name.toLowerCase()+path}>
                <Icon aria-hidden size={24} strokeWidth={1.7}/>
                <div><strong>{label}</strong><small>{summary}</small></div>
              </Link>)}
          </nav>
          <button className="lap-next" onClick={()=>jump((i+2)%(stops.length+1))}>
            {stops[i+1] ? <>
              <Flag aria-hidden size={18}/><span>Next stop</span> {stops[i+1][0]}
            </> : <><RotateCcw aria-hidden size={18}/> Back to start</>}
          </button>
        </section>)}
    </div>
  </div>
}
