import { addDays } from '@/shared/lib/time'
import type { Announcement, GuestHouseInfo, LocalizedText, RoomFacilities } from './types'

/**
 * Sample published content: what the board's staff would publish from an admin tool.
 * Timings and rules are illustrative, not official.
 */

const text = (en: string, ml: string): LocalizedText => ({ en, ml })

const ROOM_FACILITIES: RoomFacilities[] = [
  {
    typeKey: 'dormitory',
    sleeps: 1,
    features: [
      text('Bunk bed with mattress', 'മെത്തയോടു കൂടിയ ബങ്ക് ബെഡ്'),
      text('Shared bathrooms', 'പൊതു കുളിമുറികൾ'),
      text('Locker for valuables', 'വിലപിടിപ്പുള്ള സാധനങ്ങൾക്ക് ലോക്കർ'),
    ],
  },
  {
    typeKey: 'double',
    sleeps: 2,
    features: [
      text('Attached bathroom', 'അറ്റാച്ച്ഡ് കുളിമുറി'),
      text('Ceiling fan', 'സീലിംഗ് ഫാൻ'),
      text('Hot water in the morning', 'രാവിലെ ചൂടുവെള്ളം'),
    ],
  },
  {
    typeKey: 'family',
    sleeps: 4,
    features: [
      text('Attached bathroom', 'അറ്റാച്ച്ഡ് കുളിമുറി'),
      text('Air-conditioned', 'എയർ കണ്ടീഷൻ ചെയ്തത്'),
      text('Extra mattress on request', 'ആവശ്യപ്പെട്ടാൽ അധിക മെത്ത'),
    ],
  },
]

const COMMON_RULES: LocalizedText[] = [
  text('Show a photo ID matching the booking at check-in.', 'ചെക്ക്-ഇൻ സമയത്ത് ബുക്കിംഗിലെ പേരുള്ള ഫോട്ടോ ഐഡി കാണിക്കുക.'),
  text('Check-out is by 10:00 am the next day.', 'അടുത്ത ദിവസം രാവിലെ 10:00-ന് മുമ്പ് ചെക്ക്-ഔട്ട് ചെയ്യണം.'),
  text('Alcohol, smoking and non-vegetarian food are not allowed.', 'മദ്യം, പുകവലി, മാംസാഹാരം എന്നിവ അനുവദനീയമല്ല.'),
]

export const GUEST_HOUSE_INFO: GuestHouseInfo[] = [
  {
    guestHouseId: 'sannidhanam',
    templeName: text('Sabarimala Sree Dharma Sastha Temple', 'ശബരിമല ശ്രീ ധർമ്മശാസ്താ ക്ഷേത്രം'),
    about: text(
      'The hill shrine of Lord Ayyappa, reached by a forest path from Pamba. The guest house is beside the Sannidhanam.',
      'പമ്പയിൽ നിന്ന് കാനനപാതയിലൂടെ എത്തുന്ന അയ്യപ്പസ്വാമിയുടെ മലമുകളിലെ ക്ഷേത്രം. ഗസ്റ്റ് ഹൗസ് സന്നിധാനത്തിന് സമീപമാണ്.',
    ),
    distanceToTemple: '300 m',
    darshanTimings: [
      { label: text('Morning', 'രാവിലെ'), opens: '03:00', closes: '13:00' },
      { label: text('Evening', 'വൈകുന്നേരം'), opens: '16:00', closes: '23:00' },
    ],
    dressCode: text(
      'Traditional dress. Pilgrims on the vratham wear black, blue or saffron.',
      'പരമ്പരാഗത വേഷം. വ്രതമെടുത്ത തീർത്ഥാടകർ കറുപ്പ്, നീല അല്ലെങ്കിൽ കാവി വസ്ത്രം ധരിക്കുന്നു.',
    ),
    houseRules: [...COMMON_RULES, text('Irumudi can be kept in the cloak room.', 'ഇരുമുടിക്കെട്ട് ക്ലോക്ക് റൂമിൽ സൂക്ഷിക്കാം.')],
    roomFacilities: ROOM_FACILITIES,
  },
  {
    guestHouseId: 'pamba',
    templeName: text('Sabarimala Sree Dharma Sastha Temple', 'ശബരിമല ശ്രീ ധർമ്മശാസ്താ ക്ഷേത്രം'),
    about: text(
      'Base camp on the banks of the Pamba river, where the trek to Sabarimala begins.',
      'ശബരിമലയിലേക്കുള്ള മലകയറ്റം ആരംഭിക്കുന്ന പമ്പാനദിയുടെ തീരത്തെ ഇടത്താവളം.',
    ),
    distanceToTemple: '5 km (trek)',
    darshanTimings: [
      { label: text('Morning', 'രാവിലെ'), opens: '03:00', closes: '13:00' },
      { label: text('Evening', 'വൈകുന്നേരം'), opens: '16:00', closes: '23:00' },
    ],
    dressCode: text(
      'Traditional dress. Pilgrims on the vratham wear black, blue or saffron.',
      'പരമ്പരാഗത വേഷം. വ്രതമെടുത്ത തീർത്ഥാടകർ കറുപ്പ്, നീല അല്ലെങ്കിൽ കാവി വസ്ത്രം ധരിക്കുന്നു.',
    ),
    houseRules: [...COMMON_RULES, text('Do not leave clothes in the Pamba river.', 'പമ്പാനദിയിൽ വസ്ത്രങ്ങൾ ഉപേക്ഷിക്കരുത്.')],
    roomFacilities: ROOM_FACILITIES,
  },
  {
    guestHouseId: 'ettumanoor',
    templeName: text('Ettumanoor Mahadeva Temple', 'ഏറ്റുമാനൂർ മഹാദേവ ക്ഷേത്രം'),
    about: text(
      'An ancient Shiva temple known for its murals and the Ezharaponnana festival.',
      'ചുവർചിത്രങ്ങൾക്കും ഏഴരപ്പൊന്നാന ഉത്സവത്തിനും പ്രസിദ്ധമായ പുരാതന ശിവക്ഷേത്രം.',
    ),
    distanceToTemple: '800 m',
    darshanTimings: [
      { label: text('Morning', 'രാവിലെ'), opens: '04:00', closes: '12:00' },
      { label: text('Evening', 'വൈകുന്നേരം'), opens: '17:00', closes: '20:00' },
    ],
    dressCode: text(
      'Men: mundu, no shirt inside the temple. Women: saree, set-mundu or churidar.',
      'പുരുഷന്മാർ: മുണ്ട്, ക്ഷേത്രത്തിനകത്ത് ഷർട്ട് പാടില്ല. സ്ത്രീകൾ: സാരി, സെറ്റുമുണ്ട് അല്ലെങ്കിൽ ചുരിദാർ.',
    ),
    houseRules: COMMON_RULES,
    roomFacilities: ROOM_FACILITIES,
  },
]

/** Notices dated relative to `today`, so they always look current. */
export function createAnnouncements(today: string): Announcement[] {
  return [
    {
      id: 'AN-3',
      publishedOn: today,
      priority: 'important',
      guestHouseId: 'pamba',
      title: text('Heavy rush expected at Pamba', 'പമ്പയിൽ കനത്ത തിരക്ക് പ്രതീക്ഷിക്കുന്നു'),
      body: text(
        'Rooms for the next few nights are filling fast. Please book early and carry your booking ID.',
        'വരും ദിവസങ്ങളിലെ മുറികൾ വേഗം തീരുന്നു. നേരത്തെ ബുക്ക് ചെയ്യുക, ബുക്കിംഗ് ഐഡി കൈവശം വയ്ക്കുക.',
      ),
    },
    {
      id: 'AN-2',
      publishedOn: addDays(today, -1),
      priority: 'info',
      guestHouseId: 'ettumanoor',
      title: text('Evening darshan extended', 'വൈകുന്നേര ദർശന സമയം നീട്ടി'),
      body: text(
        'During the festival week the temple stays open until 21:00.',
        'ഉത്സവ ആഴ്ചയിൽ ക്ഷേത്രം രാത്രി 9 മണി വരെ തുറന്നിരിക്കും.',
      ),
    },
    {
      id: 'AN-7',
      publishedOn: addDays(today, -2),
      priority: 'info',
      guestHouseId: 'sannidhanam',
      title: text('Cloak room hours', 'ക്ലോക്ക് റൂം സമയം'),
      body: text(
        'The Sannidhanam cloak room is open from 03:00 to 23:00.',
        'സന്നിധാനത്തെ ക്ലോക്ക് റൂം പുലർച്ചെ 3 മുതൽ രാത്രി 11 വരെ പ്രവർത്തിക്കും.',
      ),
    },
    {
      id: 'AN-6',
      publishedOn: addDays(today, -3),
      priority: 'important',
      guestHouseId: null,
      title: text('Carry a photo ID', 'ഫോട്ടോ ഐഡി കൈവശം വയ്ക്കുക'),
      body: text(
        'Check-in needs a photo ID with the same name as the booking.',
        'ചെക്ക്-ഇൻ ചെയ്യാൻ ബുക്കിംഗിലെ അതേ പേരുള്ള ഫോട്ടോ ഐഡി വേണം.',
      ),
    },
    {
      id: 'AN-5',
      publishedOn: addDays(today, -5),
      priority: 'info',
      guestHouseId: 'pamba',
      title: text('Free drinking water at Pamba', 'പമ്പയിൽ സൗജന്യ കുടിവെള്ളം'),
      body: text(
        'Drinking water counters are open along the trek route.',
        'മലകയറ്റ പാതയിൽ കുടിവെള്ള കൗണ്ടറുകൾ പ്രവർത്തിക്കുന്നു.',
      ),
    },
    {
      id: 'AN-4',
      publishedOn: addDays(today, -6),
      priority: 'info',
      guestHouseId: 'ettumanoor',
      title: text('Annadanam timings', 'അന്നദാന സമയം'),
      body: text('Free meals are served from 11:30 to 14:00.', 'രാവിലെ 11:30 മുതൽ ഉച്ചയ്ക്ക് 2 വരെ സൗജന്യ ഭക്ഷണം.'),
    },
    {
      id: 'AN-1',
      publishedOn: addDays(today, -4),
      priority: 'info',
      guestHouseId: null,
      title: text('Online booking open for 7 nights', 'ഏഴ് രാത്രികളിലേക്ക് ഓൺലൈൻ ബുക്കിംഗ്'),
      body: text(
        'You can now book any guest house for tonight and the next six nights.',
        'ഇനി ഇന്നു രാത്രിയും തുടർന്നുള്ള ആറ് രാത്രികളിലേക്കും ഏത് ഗസ്റ്റ് ഹൗസും ബുക്ക് ചെയ്യാം.',
      ),
    },
  ]
}
