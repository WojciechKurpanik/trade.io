import { useMemo } from 'react';
import { createAvatar } from '@dicebear/core';
import * as personas from '@dicebear/personas';
import type { Mentor } from '../../data/mentors';

interface Props {
  mentor: Mentor;
  className?: string;
}

type PersonasOpts = Parameters<typeof createAvatar<personas.Options>>[1];

const presets: Record<string, PersonasOpts> = {
  jon: {
    facialHair: ['beardMustache'],
    facialHairProbability: 100,
    hair: ['shortCombover'],
    mouth: ['smile'],
  },
  anna: {
    hair: ['long'],
    facialHairProbability: 0,
    mouth: ['smile'],
    eyes: ['happy'],
  },
  mike: {
    hair: ['buzzcut'],
    facialHairProbability: 0,
    mouth: ['bigSmile'],
    eyes: ['open'],
  },
  jordan: {
    hair: ['cap'],
    mouth: ['smirk'],
    eyes: ['sunglasses'],
    facialHairProbability: 0,
  },
  sam: {
    hair: ['shortCombover'],
    eyes: ['glasses'],
    mouth: ['smile'],
    facialHairProbability: 0,
  },
};

export default function MentorAvatar({ mentor, className }: Props) {
  const dataUri = useMemo(
    () =>
      createAvatar(personas, {
        seed: mentor.id,
        scale: 110,
        ...(presets[mentor.id] ?? {}),
      }).toDataUri(),
    [mentor.id],
  );

  return (
    <div
      role="img"
      aria-label={`${mentor.name} avatar`}
      className={`relative overflow-hidden rounded-full ${className ?? ''}`}
      style={{ background: mentor.gradient }}
    >
      <img src={dataUri} alt="" className="absolute inset-0 h-full w-full" />
    </div>
  );
}
