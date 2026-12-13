import test from 'node:test'
import assert from 'node:assert/strict'
import {assess} from '../../client/src/utils/tripConditions.js'
import {getScoreColor} from '../../client/src/utils/safetyScoring.js'
test('trip time, distance, light and red threshold',()=>{
 const p={lat:28.61,lng:77.21}
 const noon=Date.parse('2026-12-13T12:00:00+05:30')
 const path=[p,{...p,lat:28.63}]
 assert.equal(assess([p],'walk',noon).score,85)
 assert.equal(assess([p],'walk',noon+43200000).score,55)
 assert.ok(assess(path,'walk',noon).score<assess(path,'bike',noon).score)
 assert.ok(assess(path,'walk',noon,4).score<assess(path,'walk',noon,2).score)
 assert.equal(getScoreColor(59),'#ff3838')
 assert.notEqual(getScoreColor(60),'#ff3838')
})

import { assess as local, adjust, localFactors } from './assessment.js'
test('Delhi daylight varies by area and route uses local features',async()=>{
 const time=Date.parse('2026-12-13T06:00Z')
 const points=[{lat:28.6129,lng:77.2295},{lat:28.6315,lng:77.2167}]
 const a=await local([points[0]],'walk',time)
 const b=await local([points[1]],'walk',time)
 assert.notEqual(a.score,b.score)
 const route=await local(points,'walk',time)
 assert.ok(route.areas.every(p=>p.factors))
 assert.ok(route.areas.length>2)
})
test('street segment distances and lighting at night',()=>{
 const f=localFactors({lat:0,lng:0},[{kind:'road',a:{lat:0,lon:-1},b:{lat:0,lon:1}}])
 assert.equal(f.road,0)
 assert.equal(f.lighting,'Unknown')
 const night={light:'Night',score:55}
 assert.ok(adjust(night,{...f,lighting:'Mapped lit'})>adjust(night,f))
 assert.ok(adjust(night,{...f,lighting:'Mapped unlit'})<adjust(night,f))
})
