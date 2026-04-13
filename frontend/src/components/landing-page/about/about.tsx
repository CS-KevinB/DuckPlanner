import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'

const profiles = [
  {
    name: 'Kinsey Williams',
    linkedin: 'https://www.linkedin.com/in/kinsey-williams-b058a8297/',
    github: 'https://github.com/kinsawills',
    initials: 'KW',
  },
  {
    name: 'Kevin Buie',
    linkedin: 'https://www.linkedin.com/in/kevin-buie-519043339/',
    github: 'https://github.com/CS-KevinB',
    initials: 'KB',
  },
  {
    name: 'Risha Patel',
    linkedin: 'https://www.linkedin.com/in/risha-patel3/',
    github: 'https://github.com/Rishapatel09',
    initials: 'RP',
  },
  {
    name: 'Christian Ruff',
    linkedin: 'https://www.linkedin.com/in/christian-ruff/',
    github: 'https://github.com/christianruff',
    initials: 'CR',
  },
  {
    name: 'Carson Sessoms',
    linkedin: 'https://www.linkedin.com/in/carson-sessoms/',
    github: 'https://github.com/CarsonS21',
    initials: 'CS',
  },
]

export function About() {
  return (
    <section
      id="about"
      className="flex flex-col items-center justify-center w-full mb-32 px-12"
    >
      <div className="flex flex-col w-full md:grid grid-cols-3 gap-4">
        {profiles.map(({ name, linkedin, github, initials }) => (
          <div
            key={name}
            className="flex bg-primary border border-(--gray)/40 rounded-md gap-2 p-4 ring-2 ring-primary/20 justify-center w-full"
          >
            <Avatar className="size-8">
              <AvatarFallback>{initials}</AvatarFallback>
            </Avatar>
            <div className="flex flex-col items-start justify-center gap-2 w-full">
              <h3 className="text-xl font-medium text-white">{name}</h3>
              <div className="flex items-center gap-2">
                <a href={github} target="_blank" rel="noopener noreferrer">
                  <Button
                    size="sm"
                    variant="outline"
                    className="bg-white/30 text-white flex items-center"
                  >
                    <img src="/github.svg" className="invert h-4 w-4" />
                    GitHub
                  </Button>
                </a>
                <a href={linkedin} target="_blank" rel="noopener noreferrer">
                  <Button
                    size="sm"
                    variant="outline"
                    className="bg-white/30 text-white flex items-center"
                  >
                    <img src="/linkedin.png" className="invert h-4 w-4" />
                    LinkedIn
                  </Button>
                </a>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
