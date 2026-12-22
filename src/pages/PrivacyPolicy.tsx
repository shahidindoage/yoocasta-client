import { useState, useEffect } from 'react';
import api from '../api/axios';

interface CmsContent {
  metaTitle?: string;
  metaDescription?: string;
  pageHeading?: string;
  subHeading?: string;
  body?: string;
}

const DEFAULT_HEADING = 'Privacy Policy';
const DEFAULT_SUB_HEADING = 'Last updated on 10/01/2019';

const legalBodyClass = [
  '[&_h3]:m-0 [&_h3]:mt-9 [&_h3]:pb-2.5 [&_h3]:font-grotesque [&_h3]:text-[22px] [&_h3]:font-extrabold [&_h3]:leading-tight [&_h3]:text-[#0B1E6B] sm:[&_h3]:text-[24px] [&_h3:first-child]:mt-0',
  '[&_h2]:m-0 [&_h2]:mt-10 [&_h2]:font-grotesque [&_h2]:text-[26px] [&_h2]:font-extrabold [&_h2]:leading-tight [&_h2]:text-[#0B1E6B]',
  '[&_h4]:m-0 [&_h4]:mt-7 [&_h4]:mb-2 [&_h4]:text-[14px] [&_h4]:font-extrabold [&_h4]:uppercase [&_h4]:tracking-[1.2px] [&_h4]:text-[#C71E7B]',
  '[&_p]:m-0 [&_p]:mt-3 [&_p]:text-[16px] [&_p]:leading-[1.75] [&_p]:text-[#4A5588]',
  '[&_ul]:m-0 [&_ul]:mt-3 [&_ul]:list-none [&_ul]:space-y-2 [&_ul]:p-0',
  '[&_ul>li]:relative [&_ul>li]:pl-6 [&_ul>li]:text-[16px] [&_ul>li]:leading-[1.7] [&_ul>li]:text-[#4A5588]',
  "[&_ul>li]:before:absolute [&_ul>li]:before:left-0 [&_ul>li]:before:top-[0.6em] [&_ul>li]:before:h-2 [&_ul>li]:before:w-2 [&_ul>li]:before:rounded-full [&_ul>li]:before:bg-[#FF4FA3] [&_ul>li]:before:content-['']",
  '[&_ol]:m-0 [&_ol]:mt-3 [&_ol]:list-none [&_ol]:space-y-2.5 [&_ol]:p-0 [&_ol]:[counter-reset:legal]',
  '[&_ol>li]:relative [&_ol>li]:pl-10 [&_ol>li]:text-[16px] [&_ol>li]:leading-[1.7] [&_ol>li]:text-[#4A5588] [&_ol>li]:[counter-increment:legal]',
  '[&_ol>li]:before:absolute [&_ol>li]:before:left-0 [&_ol>li]:before:top-0 [&_ol>li]:before:flex [&_ol>li]:before:h-7 [&_ol>li]:before:w-7 [&_ol>li]:before:items-center [&_ol>li]:before:justify-center [&_ol>li]:before:rounded-full [&_ol>li]:before:bg-[#FFEAF4] [&_ol>li]:before:text-[13px] [&_ol>li]:before:font-extrabold [&_ol>li]:before:text-[#C71E7B] [&_ol>li]:before:content-[counter(legal)]',
  '[&_a]:font-bold [&_a]:text-[#C71E7B] [&_a]:underline',
  '[&_strong]:font-extrabold [&_strong]:text-[#0B1E6B]',
  '[&_.legal-chip]:m-0 [&_.legal-chip]:mb-2 [&_.legal-chip]:inline-block [&_.legal-chip]:rounded-full [&_.legal-chip]:bg-[#FFEAF4] [&_.legal-chip]:px-4 [&_.legal-chip]:py-1.5 [&_.legal-chip]:text-[13px] [&_.legal-chip]:font-extrabold [&_.legal-chip]:uppercase [&_.legal-chip]:tracking-[1px] [&_.legal-chip]:text-[#C71E7B]',
  '[&_.legal-note]:m-0 [&_.legal-note]:mt-4 [&_.legal-note]:rounded-2xl [&_.legal-note]:bg-[#FFEAF4] [&_.legal-note]:px-5 [&_.legal-note]:py-4 [&_.legal-note]:text-[15px] [&_.legal-note]:font-semibold [&_.legal-note]:leading-[1.6] [&_.legal-note]:text-[#0B1E6B]',
].join(' ');

export default function PrivacyPolicy() {
  const [cms, setCms] = useState<CmsContent>({});
  const sections = [
    {
      title: null,
      content: `Your privacy is important to us. At https://www.yoocasta.com/ the services are provided by Yoocasta FZE LLC. We are committed to protect and handle your privacy and information in the most transparent manner. This statement lays out how we collect, manage, store and protect your personal data. Please read carefully this statement to get a clearer understanding about our privacy policy. By providing us with any personal information, you are consenting to the use of your personal information as contemplated in this privacy notice. If you do not agree to any part of this Policy, Please stop accessing the website and do not submit any of your personal information here.`,
    },
    {
      title: 'WHAT INFORMATION DO WE COLLECT',
      content: [
        `Your Internet Protocol (IP) address, operating system, browser type, last used domain and the domain accessed after exiting our website, the date and time of access of our website, items clicked on, viewed pages and the amount of time spent on a particular page of our website are the instances of "Non-Personally Identifiable Information" we may collect on account of your usage of our website.`,
        `We also collect certain information (automatically) through the use of "cookies" and similar tracking technologies. Cookies are small data files that are stored on a user's computer or device at the request of a website to enable the website to recognize previous visitors and retain information such as user preferences and history. If you wish to block, erase, or be warned of cookies, please refer to your browser instructions or "help screen" to learn about these functions. However, if your browser is set to not accept cookies or if you reject a cookie, you will not be able to sign in to your user account or use certain parts of the Services.`,
        `We collect your Personal Data i.e. full name, email address, phone number, current address, photos and other media that you voluntarily provide us, when you register for Yoocasta or create a talent profile.`,
        `We also collect Personal Data when you sign up for email newsletters or alerts on Yoocasta. Personal Data may contain your name, email, contact information, your location, as well as other information you provide us.`,
        `We also collect billing information when processing payment for the purchase of our services and membership.`,
        `We collect and store data about you when you use and/or communicate with the website administration.`,
        `We may also obtain information about you through third party sources as permitted by applicable law, such as public databases, social media platforms, and marketing partners.`,
      ],
    },
    {
      title: 'USE OF INFORMATION',
      content: [
        `We use your information:`,
        `To create an account for you to use our platform and services.`,
        `To respond to your requests or to manage your user account.`,
        `To fulfil your requests, respond to your inquiries.`,
        `To match your data for the potential roles and jobs with the third parties advertising such roles and jobs.`,
        `To make your talent profile visible publicly and discoverable across the worldwide web.`,
        `To use the contents of your profile on the social media platforms of Yoocasta for the marketing and promotional purposes.`,
        `To use it for analytics, reporting and marketing purpose.`,
        `To monitor the safety and security of our services and platform.`,
        `To use data and content about users for communications promoting membership, job posting, and engagement with us.`,
        `To assess the performance of advertisements displayed to our users directly by us or through third party advertising partners.`,
      ],
    },
    {
      title: 'YOUR RIGHTS IN RELATION TO YOUR INFORMATION',
      content: [
        `You have various rights in relation to your personal information as mentioned below:`,
        `To access your data.`,
        `To modify the data, you have provided to us at any time through your Yoocasta profile.`,
        `To have your data rectified promptly if it is inaccurate or incomplete.`,
        `To have your data erased in specific circumstances.`,
      ],
    },
    {
      title: 'DATA RETENTION',
      content: `We retain information for the maximum period allowable by law, where there is a reasonable business need or legitimate interest to retain such data and may store it on our server.`,
    },
    {
      title: 'CHILDREN',
      content: `Our Services are not intended for use by children under the age of 18, and such use is prohibited by our Terms of Service. We do not knowingly collect Personal Information from children under 18. If you become aware that a child has provided us with Personal Information, please contact us as set forth in this Policy.\n\nIn case a user account has been created by the Guardian of a children under the age of 18, the person doing so must be the Parent or Legal Guardian of the children and, must affirm and consent to share the information of the children.`,
    },
    {
      title: 'THIRD-PARTY DISCLOSURE',
      content: `We do not sell, trade, or make your personal data commercially available to any third party.\n\nWe may share information with our service providers for the completion of the assignment you have entrusted to us or unless such disclosure is required by law of the United Arab Emirates only.`,
    },
    {
      title: 'ONLINE ADVERTISEMENT OF THIRD PARTY',
      content: `We may also use third parties to display and target ads which might possess certain functionality (such as maps), or to place their own cookies and other tracking technologies to collect, track and analyse usage and statistical information from users. We are not responsible for the information collection practices of any third parties.`,
    },
    {
      title: 'LINKS TO OTHER SITES',
      content: `Our website, newsletters, email updates and other communications may, from time to time, contain links to and from the websites of others. The personal data that you provide through such websites is not subject to this privacy notice and the treatment of your personal data by such websites is not the responsibility of www.yoocasta.com.\n\nIf you follow a link to any other websites, please note that these websites have their own privacy notices which will set out how your information is collected and processed when visiting those sites.`,
    },
    {
      title: 'HOW WE PROTECT YOUR DATA',
      content: `We have implemented reasonable administrative, technical and physical measures to protect your personal information against loss, misuse and alteration.`,
    },
    {
      title: 'SECURITY MEASURES',
      content: [
        `We endeavour to secure your Personal Information from our end, however, no security measures are perfect or impenetrable. To protect the confidentiality of your Personal Information is your responsibility. In case of any unauthorised use of your password, Yoocasta is not responsible and you must advise us immediately by emailing us if you believe your password has been misused.`,
        `https://yoocasta.com/ will not pass any debit/credit card details to third parties.`,
        `The https://yoocasta.com/ is not responsible for the privacy policies of websites to which it links. If you provide any information to such third parties different rules regarding the collection and use of your personal information may apply. You should contact these entities directly if you have any questions about their use of the information that they collect.`,
      ],
    },
    {
      title: 'TRANSFERS OF INFORMATION',
      content: `Information about our customers, including Personal Information, may be disclosed as part of any merger, acquisition, debt financing, sale of company assets, as well as in the event of an insolvency, bankruptcy or receivership in which Personal Information could be transferred to third parties as one of Yoocasta business assets. In such an event, we will attempt to notify you before your Personal Information is transferred, but you may not have the right to opt out of any such transfer.`,
    },
    {
      title: 'CHANGES TO THIS PRIVACY POLICY',
      content: `This policy was last updated on 10/01/2019. We might change and update this policy from time to time by updating this page. We encourage you to check this page periodically to ensure that you are happy with any changes.`,
    },
    {
      title: 'POLICY QUESTIONS AND ENFORCEMENT',
      content: `We are committed to protecting the privacy of your personal information. If you have questions or comments about our administration of your personal data or deactivate profile, please contact us at support@yoocasta.com.`,
    },
  ];

  const buildDefaultBody = () =>
    sections.map((s) => {
      if (s.title === null) return `<p>${s.content}</p>`;
      if (Array.isArray(s.content)) {
        return `<h3>${s.title}</h3><ul>${s.content.map((item) => `<li>${item}</li>`).join('')}</ul>`;
      }
      return `<h3>${s.title}</h3>${s.content.split(/\n{2,}/).map((p) => `<p>${p}</p>`).join('')}`;
    }).join('');

  useEffect(() => {
    let active = true;
    api.get('/cms/privacy-policy')
      .then((res) => {
        if (!active || !res.data?.success || !res.data?.data) return;
        const d = res.data.data;
        setCms(d);
        if (d.metaTitle) document.title = d.metaTitle;
        if (d.metaDescription) {
          let meta = document.querySelector('meta[name="description"]') as HTMLMetaElement | null;
          if (!meta) {
            meta = document.createElement('meta');
            meta.name = 'description';
            document.head.appendChild(meta);
          }
          meta.content = d.metaDescription;
        }
      })
      .catch(() => {});
    return () => { active = false; };
  }, []);

  const heading = cms.pageHeading || DEFAULT_HEADING;
  const subHeading = cms.subHeading || DEFAULT_SUB_HEADING;
  const body = cms.body || buildDefaultBody();

  return (
    <div className="overflow-x-clip bg-white font-jakarta text-[#0B1E6B]" style={{ minHeight: '100vh' }}>
      {/* HERO */}
      <section className="relative overflow-hidden bg-[#0B1E6B]">
        <div className="pointer-events-none absolute -right-[110px] -top-[90px] h-[260px] w-[260px] rounded-full bg-[#FF4FA3] opacity-90 sm:-right-[120px] sm:-top-[170px] sm:h-[460px] sm:w-[460px]" />
        <div className="pointer-events-none absolute -bottom-[170px] -left-[110px] h-[260px] w-[260px] rounded-full bg-white opacity-10 sm:-bottom-[250px] sm:-left-[160px] sm:h-[440px] sm:w-[440px]" />
        <div className="relative mx-auto max-w-[1440px] px-5 pb-[120px] pt-12 sm:px-8 lg:px-20 lg:pt-16">
          <div className="text-[13px] font-extrabold uppercase tracking-[1.4px] text-[#FF4FA3]">Legal</div>
          <h1 className="m-0 mt-3 font-grotesque text-[40px] font-extrabold leading-none tracking-[-2px] text-white sm:text-[56px] lg:text-[72px]">
            {heading}
          </h1>
          {subHeading && (
            <p className="m-0 mt-[18px] max-w-[620px] text-[16px] leading-[1.6] text-white sm:text-[18px]">{subHeading}</p>
          )}
        </div>
      </section>

      {/* POLICY (overlaps the hero) */}
      <section className="relative z-10">
        <div className="mx-auto max-w-[1440px] px-5 pb-24 sm:px-8 lg:px-20" style={{ marginTop: '-64px' }}>
          <div
            className="mx-auto max-w-[980px] rounded-[32px] bg-white p-6 shadow-[0_14px_40px_rgba(11,30,107,0.18)] sm:p-10 lg:p-12"
            style={{ border: '2px solid #0B1E6B' }}
          >
            <div className={legalBodyClass} dangerouslySetInnerHTML={{ __html: body }} />
          </div>
        </div>
      </section>
    </div>
  );
}
