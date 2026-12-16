import type { Aisle } from '../types'

/**
 * Podpowiedź działu sklepu na podstawie nazwy składnika.
 * Kolejność ma znaczenie: „mleczko kokosowe” ma trafić do puszek, a nie do nabiału.
 */
const RULES: [Aisle, string[]][] = [
  ['konserwy', ['pusz', 'słoik', 'passat', 'mleczko kokos', 'koncentrat', 'oliwk', 'kukurydz', 'ciecierzyc', 'groszek konserw']],
  ['suche', ['makaron', 'spaghetti', 'ryż', 'kasz', 'mąk', 'płatk', 'cukier', 'orzech', 'soczewic', 'bułka tart', 'drożdż', 'kakao', 'rodzynk']],
  ['przyprawy', ['sól', 'pieprz', 'curry', 'oliw', 'olej', 'ocet', 'musztard', 'ketchup', 'majonez', 'sos ', 'miód', 'bulion', 'papryka słodka', 'papryka ostra', 'kmin', 'oregano', 'bazyli', 'cynamon', 'masło orzech', 'pasta curry']],
  ['nabial', ['mlek', 'mleko', 'ser', 'twaróg', 'twarog', 'jogurt', 'śmietan', 'masło', 'maslo', 'jaj', 'kefir', 'mozzarell', 'feta', 'parmezan']],
  ['mieso', ['kurczak', 'indyk', 'wołow', 'wieprz', 'mięso', 'mielon', 'boczek', 'szynk', 'kiełbas', 'łosoś', 'dorsz', 'tuńczyk', 'krewet', 'ryb', 'filet']],
  ['pieczywo', ['chleb', 'bułk', 'bagiet', 'tortill', 'pita', 'rogal']],
  ['warzywa', ['cebul', 'czosn', 'marchew', 'pomidor', 'ogór', 'papryk', 'sałat', 'brokuł', 'ziemniak', 'banan', 'jabł', 'cytryn', 'limonk', 'rzodk', 'szczypior', 'pietrusz', 'koper', 'szpinak', 'cukini', 'pieczark', 'awokado', 'kapust', 'seler', 'burak', 'dyni', 'truskaw', 'borówk', 'malin', 'gruszk', 'kalafior', 'fasolka', 'rukol', 'imbir']],
]

export function guessAisle(name: string): Aisle {
  const n = name.trim().toLocaleLowerCase('pl')
  if (!n) return 'inne'
  for (const [aisle, keywords] of RULES) {
    if (keywords.some((k) => n.includes(k))) return aisle
  }
  return 'inne'
}
