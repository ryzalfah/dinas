import {
  WaveLogoIcon,
  FacebookIcon,
  InstagramIcon,
  TwitterIcon,
  MailIcon,
} from "./icons";

const DEFAULT_CONTACT_ITEMS = [
  "Dinas Pariwisata, Brebes",
  "Jawa Tengah 52212",
  "+62 283 123 4567",
  "info@DinasPariwisata.com",
];
const SOCIAL_LINKS = [
  {
    label: "Facebook Dinas Pariwisata",
    href: "https://www.facebook.com/ISI_URL_AKUN_DINAS",
    Icon: FacebookIcon,
  },
  {
    label: "Instagram Dinas Pariwisata",
    href: "https://www.instagram.com/ISI_USERNAME_DINAS/",
    Icon: InstagramIcon,
  },
  {
    label: "Twitter/X Dinas Pariwisata",
    href: "https://x.com/ISI_USERNAME_DINAS",
    Icon: TwitterIcon,
  },
  {
    label: "Email Dinas Pariwisata",
    href: "mailto:ISI_EMAIL_DINAS",
    Icon: MailIcon,
    external: false,
  },
];

export default function SiteFooter({ contactItems = DEFAULT_CONTACT_ITEMS }) {
  return (
    <footer className="bg-[linear-gradient(90deg,#1C398E_0%,#005F78_100%)] px-4 py-4 sm:px-6 sm:py-5 lg:px-8 lg:py-6">
      <div className="mx-auto grid w-full max-w-7xl grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-3 sm:gap-6">
        <div className="col-span-2 flex flex-col gap-2 sm:col-span-1">
          <div className="flex items-center gap-2">
            <WaveLogoIcon />
            <div className="flex flex-col justify-center">
              <span className="font-[family-name:var(--font-libre)] text-lg font-bold tracking-tight text-white">
                Jelajah Brebes
              </span>
              <span className="font-[family-name:var(--font-jetbrains)] text-[10px] tracking-widest text-white uppercase">
                Central Java, Indonesia
              </span>
            </div>
          </div>
          <p className="max-w-xs text-xs leading-relaxed text-[#DBEAFE]">
            Jelajahi pesona Brebes, dari pegunungan yang sejuk hingga pantai dan waduk yang menawan.
          </p>
        </div>

        <div className="flex min-w-0 flex-col gap-2">
          <h4 className="text-sm font-bold text-white">Kontak</h4>
          <ul className="flex flex-col gap-1 text-[11px] leading-relaxed text-[#DBEAFE] sm:text-xs">
            {contactItems.map((item, index) => (
              <li key={`${item}-${index}`}>{item}</li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col gap-2">
          <h4 className="text-sm font-bold text-white">Ikuti Kami</h4>
          <div className="flex gap-2">
            {SOCIAL_LINKS.map(({ label, href, Icon, external = true }) => (
              <a
                key={label}
                href={href}
                aria-label={label}
                title={label}
                {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
                className="flex h-7 w-7 items-center justify-center rounded-full bg-[#1447E6] text-white transition-colors hover:bg-[#003178] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <Icon />
              </a>
            ))}
          </div>
        </div>
      </div>
      <div className="mx-auto mt-4 w-full max-w-7xl border-t border-[#1447E6] pt-3 text-center text-[10px] leading-relaxed text-[#BEDBFF] sm:text-xs">
        © 2026 Dinas Kebudayaan dan Pariwisata Kab. Brebes. Semua hak dilindungi.
      </div>
    </footer>
  );
}
