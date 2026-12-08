import { stageFor, type Domain, type Language } from './world'
import { shipTier } from './rules'

export type Point = [number, number, number]
export type Selection = {
  title: string; subtitle: string; stage: number; description: string
  discoveries: string[]; target: Point
}
export const starNames = ['Scientific Thinking','Logical Reasoning','Analytical Thinking']
export const skyNames = ['Mathematical Framework','Reading Comprehension',...starNames]
export const skyPoints: Point[] = [[-4.4,2.68,-3.3],[4.05,2.52,-3.2],[-1.15,2.63,-3.55],[.22,3.02,-3.95],[1.43,2.58,-3.75]]
export const boats = ['Bamboo raft','Rowboat','Sailing dinghy','Sloop','Merchant schooner','Brig','Three-masted clipper','Grand sailing yacht']
export function selectSky(i:number, level:number):Selection {
  const descriptions = [
    'Mathematical mastery shapes the solar surface, corona and daylight over the archipelago.',
    'Reading mastery reveals a growing fraction of the cratered lunar surface.',
    'Scientific thinking lights one of the three stars in the critical thinking constellation.',
    'Logical reasoning strengthens this star and its connections to the constellation.',
    'Analytical thinking determines the intensity of this star in the constellation.',
  ]
  return {title:skyNames[i],subtitle:'Level '+level,stage:stageFor(level),description:descriptions[i],discoveries:[],target:skyPoints[i]}
}
export function selectDomain(d:Domain):Selection {
  return {title:d.name,subtitle:'Level '+d.level,stage:stageFor(d.level),description:d.description,
    discoveries:d.discoveries,target:[d.position[0],.48,d.position[2]]}
}
export function selectLanguage(l:Language):Selection {
  const tier=shipTier(l)
  return {title:l.name+' voyage',subtitle:l.proficiency,stage:tier-1,description:'The vessel evolves with language proficiency.',
    discoveries:[boats[Math.min(boats.length-1,tier-1)]],target:[l.position[0],.32,l.position[2]]}
}
