import type { Lang } from './phrases'

// The locals who say the phrases. Each language has its own cast; the first one is the
// default (free) voice, the others are Pro. Clips live in public/audio/<lang>/<id>.mp3 for
// the default voice and public/audio/<lang>/<key>/<id>.mp3 for the others; faces in
// public/voices/<lang>-<key>.webp. scripts/generate-audio.ts records them from `eleven`
// (an ElevenLabs voice-library id); `who` is the caricature brief for the face.
export interface Voice {
  key: string
  name: string
  eleven: string
  who: string
}

export const VOICES: Record<Lang, Voice[]> = {
  en: [
    { key: 'a', name: 'George', eleven: 'JBFqnCBsd6RMkjVDRZzb', who: 'a posh older London gentleman with a bowler hat, grey moustache and a teacup, raising one eyebrow' },
    { key: 'b', name: 'Hope', eleven: 'uYXf8XasLslADfZ2MB4u', who: 'a gossipy young American woman with big hoop earrings, a high ponytail and her phone in hand, mid-gasp' },
  ],
  fr: [
    { key: 'a', name: 'Léo', eleven: 'AfbuxQ9DVtS4azaxN1W7', who: 'a grumpy Paris waiter with a curled moustache, black waistcoat and a tray, rolling his eyes' },
    { key: 'b', name: 'Victoria', eleven: 'O31r762Gb3WFygrEOGh0', who: 'a chic young Parisienne with a red beret, striped top and sunglasses, looking unimpressed' },
  ],
  es: [
    { key: 'a', name: 'Johnny', eleven: 'HMCmDsbKeaSZp5LMOYKR', who: 'a cheeky Madrid tapas bartender with slicked hair and a towel over his shoulder, grinning' },
    { key: 'b', name: 'Mari Carmen', eleven: 'YDDaC9XKjODs7hY78qEW', who: 'a middle-aged Spanish auntie with curlers, a hand fan and a shopping bag, mid-complaint' },
  ],
  it: [
    { key: 'a', name: 'Marco', eleven: 'W71zT1VwIFFx3mMGH2uZ', who: 'an expressive Roman man with a tiny espresso cup, doing the pinched-fingers hand gesture' },
    { key: 'b', name: 'Linda', eleven: '3DPhHWXDY263XJ1d2EPN', who: 'a fiery young Milanese fashionista with big sunglasses on her head and a designer handbag, hand on hip' },
  ],
  de: [
    { key: 'a', name: 'Mark', eleven: 'fzqS9sNPYJhLlhsfDm0l', who: 'a stern Berlin ticket inspector with a cap and a clipboard, frowning' },
    { key: 'b', name: 'Carola', eleven: 'K75lPKuh15SyVhQC1LrE', who: 'a sharp no-nonsense German office lady with a tight bun, glasses and a pointed pen' },
  ],
  pt: [
    { key: 'a', name: 'Diego', eleven: 'rpNe0HOx7heUulPiOEaG', who: 'a laid-back Rio beach guy with a tank top, sunglasses and a coconut, smirking' },
    { key: 'b', name: 'Amandoca', eleven: 'r2fkFV8WAqXq2AqBpgJT', who: 'a fun Brazilian woman with big curly hair and a flower behind her ear, laughing' },
  ],
  'pt-pt': [
    { key: 'a', name: 'Dinis', eleven: 'RROBrqjHiRb8zmRgGV11', who: 'a Lisbon tram driver with a flat cap and a thick moustache, leaning out of the window' },
    { key: 'b', name: 'Mariza', eleven: 'zKjRewuiqTkXNUVAMwat', who: 'a cool young Lisbon woman with a black shawl and a pastel de nata, calm and unimpressed' },
  ],
  nl: [
    { key: 'a', name: 'Ido', eleven: 'dLPO5AsXc3FZDbTh1IKa', who: 'a tall Amsterdam cyclist with a bike helmet and a scarf, ringing his bell impatiently' },
    { key: 'b', name: 'Roos', eleven: '7qdUFMklKPaaAVMsBTBt', who: 'a cheerful Dutch flower seller with blonde braids and an armful of tulips' },
  ],
  ja: [
    { key: 'a', name: 'Otani', eleven: '3JDquces8E8bkmvbh6Bc', who: 'a tired Tokyo salaryman with a loose tie, neat side parting and a briefcase, sighing' },
    { key: 'b', name: 'Hina', eleven: 'lhTvHflPVOqgSWyuWQry', who: 'a super cute Japanese idol girl with twin tails and a sparkly bow, sweetly smiling but with a mischievous glint' },
  ],
  el: [
    { key: 'a', name: 'Eugene', eleven: '5DAtyqt3LGjv9jkjNVFd', who: 'a Greek taverna owner with a big moustache, fisherman cap and worry beads' },
    { key: 'b', name: 'Sophia', eleven: '7smwXrU3C1PfaspIIUZB', who: 'an assertive Athens kiosk lady with dark curly hair and gold earrings, arms crossed' },
  ],
  tr: [
    { key: 'a', name: 'Fatih', eleven: '7VqWGAWwo2HMrylfKrcm', who: 'an Istanbul taxi driver with a thick moustache and one arm out of the car window, honking' },
    { key: 'b', name: 'Gökçe', eleven: 'oPC5I9GKjMReiaM29gjY', who: 'a lively young Istanbul bazaar seller with big gold earrings and a tulip-shaped glass of tea, haggling' },
  ],
  pl: [
    { key: 'a', name: 'Piotr', eleven: 'o2xdfKUpc1Bwq7RchZuW', who: 'a Kraków bus driver with a buzz cut and a tracksuit jacket, unimpressed' },
    { key: 'b', name: 'Aleksandra', eleven: '8EWWaNTDrqObI22Gvo1q', who: 'a hurried young Warsaw student with a long blonde braid, a coffee and a backpack' },
  ],
  zh: [
    { key: 'a', name: 'Evan', eleven: 'MI36FIkp9wRP7cpWKPTl', who: 'a Beijing street food vendor with a white cap and skewers, shouting cheerfully' },
    { key: 'b', name: 'Stella', eleven: 'BqljjWyTnrioXPCNkCd4', who: 'a cold, unimpressed Beijing office manager with a sleek bob and a thermos, one eyebrow raised' },
  ],
  ko: [
    { key: 'a', name: 'Taehyung', eleven: 'm3gJBS8OofDJfycyA2Ip', who: 'a stylish Seoul K-pop guy with dyed hair and an oversized jacket, doing a finger heart' },
    { key: 'b', name: 'Jisoo', eleven: 'iWLjl1zCuqXRkW6494ve', who: 'a bubbly Seoul vlogger girl with a selfie stick and a bucket hat, mid-wink' },
  ],
  th: [
    { key: 'a', name: 'Kirin', eleven: 'uI1epevl1X6hqrxEciKt', who: 'a Bangkok tuk-tuk driver with a cap and a big grin, thumbs up' },
    { key: 'b', name: 'Beam', eleven: 'UjBxWv1V7fV0cO58n675', who: 'a young Bangkok street food seller with an apron and a wok, smiling sweetly' },
  ],
  id: [
    { key: 'a', name: 'Dakocan', eleven: 'plgKUYgnlZ1DCNh54DwJ', who: 'a Bali surfer with long hair, a flower shirt and a surfboard, relaxed' },
    { key: 'b', name: 'Cahaya', eleven: 'iWydkXKoiVtvdn4vLKp9', who: 'a trendy young Jakarta influencer with a cropped jacket, a ring light and an iced coffee' },
  ],
}

export const defaultVoice = (lang: Lang) => VOICES[lang][0]

export function voiceFor(lang: Lang, key: string | undefined): Voice {
  return VOICES[lang].find((v) => v.key === key) ?? defaultVoice(lang)
}

export function clipPath(lang: Lang, voice: Voice, phraseId: string) {
  return voice === defaultVoice(lang) ? `${lang}/${phraseId}.mp3` : `${lang}/${voice.key}/${phraseId}.mp3`
}

export const facePath = (lang: Lang, voice: Voice) => `voices/${lang}-${voice.key}.webp`
