import { describe, it, expect } from 'vitest';
import { SUBJECTS } from '../../src/content/subjects';
import { toysFor, findToy, TOYS } from '../../src/content/registry';

describe('subjects/registry', () => {
  it('has 8 subjects in order', () => {
    expect(SUBJECTS.length).toBe(8);
    expect(SUBJECTS.map(s => s.id)).toEqual(['math', 'english', 'science', 'gp', 'wellbeing', 'art', 'music', 'computing']);
    expect(SUBJECTS.map(s => s.title)).toEqual(['Maths', 'English', 'Science', 'Global Perspectives', 'Wellbeing', 'Art & Design', 'Music', 'Computing']);
    expect(SUBJECTS.map(s => s.icon)).toEqual(['🔢', '🔤', '🔬', '🌏', '💛', '🎨', '🎵', '🤖']);
  });
  it('toysFor filters by subject and stage', () => {
    expect(toysFor('english', 1).map(t => t.meta.id)).toEqual(['sentenceFixer', 'soundBuilder', 'trickyWords']);
    expect(toysFor('english', 3).map(t => t.meta.id)).toEqual(['wordSorter', 'pastTense', 'affixLab', 'storyTime']);
    expect(TOYS.map(t => t.meta.id)).toContain('clock');
    expect(findToy('clock')?.meta.title).toBe('Tick-Tock Time');
  });
  it('math toys go from easiest to hardest (Cambridge order), per strand', () => {
    const ids = (strand: string) => toysFor('math', 3).filter(t => t.meta.strand === strand).map(t => t.meta.id);
    expect(ids('number')).toEqual(['count20', 'placeValue', 'numberLine', 'moneyShop', 'patterns', 'fractions', 'multiply', 'shareGroup', 'bigMultiply']);
    expect(ids('statistics')).toEqual(['graphBuilder', 'chanceSpinner']);
    expect(ids('geometry')).toEqual(['shapes', 'clock', 'timeTrip', 'measureIt', 'areaPerimeter', 'treasureMap', 'mirrorMove', 'angles']);
    expect(toysFor('math', 1).map(t => t.meta.id)).toEqual(['count20', 'placeValue', 'numberLine', 'moneyShop', 'patterns', 'fractions', 'shapes', 'clock', 'timeTrip', 'measureIt', 'treasureMap', 'mirrorMove', 'graphBuilder']);
  });
  it('no two toys share an icon', () => {
    const icons = TOYS.map(t => t.meta.icon);
    expect(icons.filter((ic, i) => icons.indexOf(ic) !== i)).toEqual([]);
  });
  it('findToy unknown → undefined', () => {
    expect(findToy('nope')).toBeUndefined();
  });
});
