'use client';

import React from 'react';
import Image from 'next/image';

interface RegistrySidebarProps {
  activeNav: 'dashboard' | 'queue' | 'builder' | 'units' | 'students' | 'audit' | 'settings';
  onNavClick?: (nav: 'dashboard' | 'queue' | 'builder' | 'units' | 'students' | 'audit' | 'settings') => void;
  isOfficerMode?: boolean; // Step 3 uses Mrs. Ngozi Eze
  onShowToast?: (msg: string) => void;
  isFullPage?: boolean;
}

function ClearUsLogo({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="40" height="40" rx="10" fill="url(#sidebar_clearus_linear)" />
      <path
        d="M29.15 18.1514V23.6514M14.4834 20.4431V23.6514C14.4834 25.2098 16.9584 26.4014 19.9834 26.4014C23.0084 26.4014 25.4834 25.2098 25.4834 23.6514V20.4431M11.3667 17.3264L19.25 13.7514C19.4813 13.6505 19.731 13.5984 19.9834 13.5984C20.2358 13.5984 20.4854 13.6505 20.7167 13.7514L28.6 17.3264C28.755 17.4015 28.8857 17.5187 28.9772 17.6646C29.0686 17.8105 29.1171 17.9792 29.1171 18.1514C29.1171 18.3236 29.0686 18.4924 28.9772 18.6383C28.8857 18.7842 28.755 18.9014 28.6 18.9764L20.7167 22.5514C20.4854 22.6524 20.2358 22.7045 19.9834 22.7045C19.731 22.7045 19.4813 22.6524 19.25 22.5514L11.3667 18.9764C11.2117 18.9014 11.081 18.7842 10.9896 18.6383C10.8496 18.4924 10.8496 18.3236 10.8496 18.1514C10.8496 17.9792 10.8981 17.8105 10.9896 17.6646C11.081 17.5187 11.2117 17.4015 11.3667 17.3264Z"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        stroke="#DCFCE7"
      />
      <defs>
        <linearGradient id="sidebar_clearus_linear" x1="0" y1="0" x2="28.2885" y2="28.2885" gradientUnits="userSpaceOnUse">
          <stop stopColor="#16A34A" />
          <stop offset="1" stopColor="#15803D" />
        </linearGradient>
      </defs>
    </svg>
  );
}

/* ─── EXACT FILLED Nav Icons from Figma Staff Dashboard (698:7819) ─── */

function NavDashboardIcon({ active }: { active?: boolean }) {
  const color = active ? '#15803D' : '#5E7165';
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M0 14.9714V9.82857C0 9.26051 0.447715 8.8 1 8.8H4C4.55228 8.8 5 9.26051 5 9.82857V14.9714C5 15.5395 4.55228 16 4 16H1C0.447715 16 0 15.5395 0 14.9714Z" fill={color} />
      <path d="M7 14.9714V9.82857C7 9.26051 7.44772 8.8 8 8.8H15C15.5523 8.8 16 9.26051 16 9.82857V14.9714C16 15.5395 15.5523 16 15 16H8C7.44772 16 7 15.5395 7 14.9714Z" fill={color} />
      <path d="M0 6.17143V1.02857C0 0.460507 0.447715 0 1 0H8C8.55229 0 9 0.460507 9 1.02857V6.17143C9 6.73949 8.55229 7.2 8 7.2H1C0.447715 7.2 0 6.73949 0 6.17143Z" fill={color} />
      <path d="M11 6.17143V1.02857C11 0.460507 11.4477 0 12 0H15C15.5523 0 16 0.460507 16 1.02857V6.17143C16 6.73949 15.5523 7.2 15 7.2H12C11.4477 7.2 11 6.73949 11 6.17143Z" fill={color} />
    </svg>
  );
}

function NavQueueIcon({ active }: { active?: boolean }) {
  const color = active ? '#15803D' : '#5E7165';
  return (
    <svg width="15" height="14" viewBox="0 0 22 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M4.45 1.11L1 8V14C1 14.5304 1.21071 15.0391 1.58579 15.4142C1.96086 15.7893 2.46957 16 3 16H19C19.5304 16 20.0391 15.7893 20.4142 15.4142C20.7893 15.0391 21 14.5304 21 14V8L17.55 1.11C17.3844 0.776787 17.1292 0.496371 16.813 0.30028C16.4967 0.104188 16.1321 0.000197442 15.76 0H6.24C5.86792 0.000197442 5.50326 0.104188 5.18704 0.30028C4.87083 0.496371 4.61558 0.776787 4.45 1.11Z"
        fill={color}
      />
      <path
        d="M21 8H15L13 11H9L7 8H1"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        stroke={active ? '#DCFCE7' : '#FFFFFF'}
      />
    </svg>
  );
}

function NavBuilderIcon({ active }: { active?: boolean }) {
  const color = active ? '#15803D' : '#5E7165';
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M2.2887 1.53383C2.55315 1.5183 2.93562 1.53024 3.20859 1.53038L7.21159 1.53036C7.61875 1.53045 8.02858 1.53581 8.43604 1.53478C8.5075 1.5346 8.61616 1.54259 8.67537 1.58166C8.79044 1.65761 8.9435 1.8085 8.97289 1.94569C8.92583 2.22965 8.23821 2.83123 8.02295 3.04596L6.40256 4.68189C6.16086 4.93082 5.96512 5.07455 5.75953 5.36737C5.47596 5.77127 5.36845 6.06668 5.30477 6.55761C5.26999 6.82572 5.21362 7.10291 5.18353 7.38001C5.12935 7.89569 4.98847 8.39719 4.91817 8.91033C4.83257 9.53541 5.13395 10.3069 5.6589 10.6716C6.01739 10.9207 6.31892 11.0497 6.75997 11.0856C7.02181 11.107 7.26732 11.0159 7.52418 10.9808C8.09712 10.8987 8.67478 10.8019 9.23983 10.6777C9.39987 10.6427 9.5855 10.6345 9.74123 10.5896C10.0245 10.5081 10.3106 10.3919 10.5677 10.2487C10.7913 10.1189 10.9452 9.89276 11.1236 9.71645C11.2216 9.61222 11.3692 9.52024 11.4619 9.41462C11.6608 9.18836 11.867 8.98867 12.0878 8.78523C12.1879 8.6931 12.2771 8.55974 12.3802 8.46255C12.4974 8.35201 12.6275 8.252 12.7397 8.139L13.3611 7.50553C13.5639 7.29472 13.8132 6.93971 14.1563 7.07455C14.2082 7.09495 14.2823 7.1518 14.3292 7.18514C14.4593 7.49131 14.4138 8.10248 14.4126 8.45033L14.4119 12.0192C14.4119 12.9597 14.5295 14.1996 13.9269 14.9886C13.2801 15.8355 12.3679 16.0004 11.3642 15.9999L3.01131 16C2.22854 16.0012 1.53408 15.898 0.894641 15.3865C0.781848 15.2963 0.70636 15.1857 0.609738 15.0837C-0.0562337 14.3806 0.0498857 13.5234 0.0489958 12.6107L0.0519296 10.8494C0.0555726 10.2873 0.0864545 9.73162 0.0141093 9.17402C-0.00496772 9.02694 0.0307529 8.8292 0.0329777 8.67655C0.0367736 8.41658 0.0415569 8.15361 0.0384562 7.89323C-0.0177042 6.94042 0.00422332 5.98059 0.00418161 5.02508L0.00363931 4.3226C0.00340293 4.19611 -0.00299303 3.98264 0.0154027 3.86593C0.0951173 3.36016 0.19491 2.92854 0.530955 2.5241C0.782335 2.21354 0.995004 1.97711 1.36564 1.8134C1.59517 1.71201 1.67022 1.67339 1.9296 1.633C2.05308 1.61376 2.12877 1.54785 2.2887 1.53383ZM0.137109 13.6483C0.168978 13.1828 0.139806 12.6767 0.146341 12.2082C0.153892 11.667 0.138903 11.1214 0.142685 10.5799C0.142893 10.5493 0.138291 10.5347 0.121661 10.5095L0.1213 12.2993C0.120855 12.4817 0.0980649 13.5436 0.137109 13.6483Z"
        fill={color}
      />
      <path
        d="M13.6933 0.00222595C14.3753 -0.0222653 14.4282 0.154253 14.8632 0.585911L15.4832 1.20998C15.728 1.45717 15.9222 1.60405 15.9873 1.97412C16.0321 2.22948 15.9557 2.52026 15.8036 2.73019C15.6857 2.85629 15.5275 3.14315 15.3986 3.24505C15.0731 3.50243 14.7898 3.79954 14.4985 4.09128L11.8964 6.69361C11.656 6.93402 11.4765 7.15365 11.209 7.38154C11.0168 7.54535 10.7916 7.80745 10.6025 7.99094C10.3718 8.21476 10.1767 8.49017 9.90781 8.68949C9.7536 8.83643 9.65975 8.93509 9.44548 8.98435C9.14236 9.05393 8.83416 9.09582 8.52695 9.15092C8.4243 9.16651 8.30502 9.19309 8.20058 9.21299L7.34289 9.37107C7.22583 9.39236 6.97626 9.44802 6.8712 9.44593C6.31189 9.4355 6.59864 8.67279 6.65527 8.37657C6.77471 7.7518 6.86208 7.13536 7.00319 6.52019C7.09146 6.13541 7.45427 5.90579 7.72079 5.65271C7.91964 5.45132 8.10598 5.22932 8.32588 5.04346C8.4304 4.9544 8.53956 4.78099 8.64849 4.68782C8.86996 4.48797 9.0838 4.29097 9.28335 4.06854C9.37095 3.97151 9.49401 3.87694 9.58842 3.78204L12.1324 1.23295L12.8237 0.534855C13.1273 0.229341 13.2384 0.073195 13.6933 0.00222595Z"
        fill={color}
      />
    </svg>
  );
}

function NavUnitsIcon({ active }: { active?: boolean }) {
  const color = active ? '#15803D' : '#5E7165';
  return (
    <svg width="14" height="14" viewBox="0 0 15 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M7.2699 9.58549C7.79959 9.5687 8.7812 9.68331 9.32421 9.81063C10.0943 9.99117 11.0223 10.4403 11.7122 10.8213C12.0132 10.9875 12.4629 11.3992 12.7486 11.613C13.7177 12.5176 14.6382 13.7149 14.9723 15.0234C15.0572 15.3717 14.936 15.565 14.7569 15.8313C14.0943 16.0858 12.7389 15.9771 11.9963 15.9761L3.15089 15.9754C2.34801 15.9779 1.51893 16.0134 0.719338 15.9674C0.54529 15.9575 0.404255 15.9284 0.266993 15.8175C0.116881 15.6984 0.021484 15.5225 0.00295266 15.3307C-0.0188223 15.0939 0.0841684 14.8251 0.169609 14.6033C1.10616 12.1715 3.26381 10.4025 5.75632 9.79661C6.1929 9.6905 6.81534 9.62747 7.2699 9.58549Z"
        fill={color}
      />
      <path
        d="M7.00214 0.0326316C9.17255 -0.24724 11.1562 1.30414 11.4313 3.49659C11.7063 5.68903 10.1685 7.69115 7.99763 7.96696C5.82956 8.24238 3.85051 6.69164 3.57581 4.50206C3.30108 2.31249 4.83461 0.312147 7.00214 0.0326316Z"
        fill={color}
      />
    </svg>
  );
}

function NavStudentsIcon({ active }: { active?: boolean }) {
  const color = active ? '#15803D' : '#5E7165';
  return (
    <svg width="14" height="15" viewBox="0 0 16 19" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M7.73398 0.0076803C8.18559 -0.0198007 8.64536 0.0226185 9.06736 0.197674C9.44578 0.354662 9.82193 0.528406 10.1972 0.694004L14.6497 2.66443C15.0062 2.82218 15.3641 2.97782 15.7186 3.13966C15.9848 3.26124 16.0817 3.58075 15.924 3.82626C15.8688 3.9121 15.8182 3.94999 15.738 4.00763C15.7541 5.04593 15.7392 6.12545 15.7392 7.16722L15.7405 8.29217C15.7409 8.4977 15.7462 8.70625 15.7358 8.91134C15.715 9.32594 15.36 9.62933 14.945 9.58899C14.754 9.56979 14.5785 9.476 14.4567 9.32808C14.366 9.21757 14.3211 9.11135 14.3111 8.96949C14.2936 8.71967 14.3001 8.4512 14.3002 8.20055L14.3003 5.3854C14.3001 5.18342 14.2876 4.83391 14.3065 4.64246C14.1207 4.70364 13.775 4.87418 13.5841 4.95558C13.0117 5.1997 12.4405 5.47316 11.8672 5.71441C11.8596 5.87078 11.866 6.08649 11.8646 6.24437C11.8537 7.50339 11.9771 8.24909 11.3336 9.38164C11.1583 9.68064 10.9427 9.95443 10.6929 10.1952C9.95401 10.9091 8.95979 11.3003 7.93039 11.2821C6.89766 11.2637 5.91514 10.8351 5.20127 10.0917C4.60363 9.47182 4.23365 8.66904 4.15125 7.81356C4.12488 7.54266 4.13274 7.15666 4.13254 6.87895C4.13023 6.48902 4.13169 6.09909 4.13692 5.70919C4.04087 5.68137 3.83806 5.58383 3.7404 5.54021L3.01908 5.21988L1.06077 4.35466C0.890754 4.27959 0.71937 4.20502 0.550233 4.12941C0.308293 4.02125 0.0272864 3.94238 0.00235721 3.63071C-0.0185779 3.36888 0.100667 3.21681 0.330874 3.11466C0.700954 2.95045 1.07181 2.78962 1.44173 2.62593L5.85875 0.670772C6.19883 0.519819 6.63698 0.309915 6.97801 0.181131C7.22097 0.0895018 7.4753 0.0311499 7.73398 0.0076803Z"
        fill={color}
      />
      <path
        d="M5.01008 12.3684C5.21597 12.3533 5.41799 12.3852 5.59241 12.5035C5.80537 12.6479 5.99112 12.8631 6.17436 13.0448C6.54569 13.4132 6.90785 13.7914 7.27855 14.1604C7.62482 14.5114 8.12363 14.5838 8.53836 14.3107C8.67214 14.2227 8.90714 13.9704 9.03093 13.8454L9.79594 13.0719C9.95571 12.9102 10.2352 12.6078 10.4173 12.4959C10.5537 12.4101 10.7115 12.3641 10.8728 12.3633C10.9436 12.3629 11.0381 12.3725 11.1065 12.3916C13.25 12.9898 15.6984 14.5874 15.7369 17.0509C15.748 17.7687 15.3542 18.426 14.722 18.7672C14.2064 19.0454 13.6864 18.9973 13.1212 18.9961L3.19247 18.9969C2.92071 18.9969 2.6432 18.9931 2.37182 18.9966C1.89357 19.0027 1.50352 18.9342 1.09698 18.6595C0.679111 18.3762 0.390978 17.9397 0.295687 17.4454C0.141221 16.5986 0.477918 15.6159 0.96957 14.9245C1.72519 13.8619 2.88071 13.1284 4.08452 12.6614C4.34467 12.5605 4.73982 12.4159 5.01008 12.3684Z"
        fill={color}
      />
    </svg>
  );
}

function NavAuditLogIcon({ active }: { active?: boolean }) {
  const color = active ? '#15803D' : '#5E7165';
  return (
    <svg width="13" height="14" viewBox="0 0 13 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M1.6 16C1.17565 16 0.768687 15.8314 0.468629 15.5314C0.168571 15.2313 0 14.8243 0 14.4V1.6C0 1.17566 0.168571 0.76869 0.468629 0.468632C0.768687 0.168573 1.17565 2.52199e-06 1.6 2.52199e-06H8C8.25324 -0.000407923 8.50406 0.0492843 8.73802 0.146218C8.97198 0.243151 9.18445 0.38541 9.3632 0.564802L12.2336 3.4352C12.4135 3.61401 12.5561 3.82668 12.6534 4.06093C12.7506 4.29518 12.8004 4.54638 12.8 4.8V14.4C12.8 14.8243 12.6314 15.2313 12.3314 15.5314C12.0313 15.8314 11.6243 16 11.2 16H1.6Z"
        fill={color}
      />
      <path d="M3.2002 8.7998H4.80019" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" stroke={active ? '#DCFCE7' : '#FFFFFF'} />
      <path d="M8 8.7998H9.6" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" stroke={active ? '#DCFCE7' : '#FFFFFF'} />
      <path d="M3.2002 12H4.80019" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" stroke={active ? '#DCFCE7' : '#FFFFFF'} />
      <path d="M8 12H9.6" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" stroke={active ? '#DCFCE7' : '#FFFFFF'} />
    </svg>
  );
}

function NavSettingsIcon({ active }: { active?: boolean }) {
  const color = active ? '#15803D' : '#5E7165';
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M7.33347 0.0740198C7.67264 0.0199631 8.49195 -0.0854558 8.78581 0.12922C8.9944 0.281591 9.19394 0.911192 9.37203 1.13292C9.84305 1.71946 11.1431 2.37731 11.881 2.23126C12.3673 2.13501 12.5821 1.85602 13.1817 1.85373C13.508 2.06805 13.9265 2.49057 14.0677 2.87969C14.0877 3.08762 13.9131 3.38351 13.8703 3.5695C13.6416 4.56296 13.744 5.32912 14.3852 6.13064C14.8611 6.72545 15.1004 6.8738 15.8021 7.19027C15.963 7.58609 16.0794 8.0855 15.9332 8.50579C15.8677 8.69401 15.6305 8.93364 15.4369 8.99491C14.2564 9.36836 13.4441 11.1609 13.8817 12.3262C13.943 12.4893 14.1657 12.9188 14.104 13.0699C14.0223 13.2697 13.8109 13.6181 13.645 13.7549C13.2336 13.847 12.5511 13.8457 12.1152 13.8558C11.8677 13.8086 11.4093 13.7573 11.1614 13.8255C10.6031 13.9997 9.72057 14.3241 9.36559 14.8067C9.1143 15.1483 9.00143 15.8885 8.48353 15.9686C7.00488 16.1975 7.19927 15.1224 6.3937 14.4393C5.91522 14.0335 4.78187 13.7163 4.12049 13.8097C3.70359 13.7094 3.45697 13.8114 3.0376 13.8458C2.85993 13.8604 2.82412 13.8256 2.63339 13.8873C2.48764 13.7903 2.27089 13.5511 2.16839 13.402C1.8487 12.9742 2.22838 12.5507 2.3118 12.1291C2.52022 11.0759 2.12718 9.84428 1.19643 9.26694C0.923638 9.09772 0.365468 8.8724 0.216175 8.61643C0.211827 8.4477 0.196957 8.39593 0.204499 8.20189C0.215209 8.07246 0.208499 7.94307 0.204687 7.81323C0.229355 7.69709 0.111171 7.59224 0.206083 7.25884L0.226161 7.24169C0.455897 7.04841 0.82886 6.99718 1.04606 6.83177C1.7321 6.30925 2.27307 5.57031 2.35053 4.68681C2.41903 3.90587 2.2367 3.62661 2.05922 2.93917C2.18111 2.66796 2.60427 2.00635 2.90435 1.94015C3.55231 1.7972 4.28041 2.48496 4.99711 2.20624C5.47255 2.02134 6.04285 1.74924 6.44848 1.44193C6.89376 1.10458 6.99645 0.423756 7.33347 0.0740198ZM9.78228 11.4898C9.99242 11.6799 10.2208 11.5065 10.2686 11.2601C11.0122 10.655 11.719 9.77503 11.9121 8.8068C11.9545 8.77471 12.0142 8.66616 12.0599 8.605L12.0855 8.59866L12.1182 8.52751C12.1809 8.22805 12.1779 8.10665 12.177 7.80346C12.2317 7.4657 12.1097 7.4553 11.9453 7.19109L11.9363 7.17636C11.8132 6.4129 11.3053 5.65692 10.7962 5.10127C10.3229 4.58455 9.63787 4.35822 8.99368 4.14679C8.93621 4.12025 8.86011 4.10329 8.79787 4.08663C8.55337 3.91706 7.75411 3.94529 7.44951 3.98456C7.18995 4.01801 7.0799 4.13492 6.85486 4.24864C5.2893 4.6692 3.72785 6.90066 4.09193 8.49583C4.54539 10.4825 6.07195 11.9598 8.14191 11.8729C8.87294 11.8422 9.13462 11.8152 9.78228 11.4898Z"
        fill={color}
      />
    </svg>
  );
}

function NavActivityIcon({ active }: { active?: boolean }) {
  const color = active ? '#15803D' : '#5E7165';
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="8" cy="8" r="7" stroke={color} strokeWidth="1.8" />
      <polyline points="8 4 8 8 11 10" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#8A9A90" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  );
}

function HelpIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 20 20" fill="none">
      <circle cx="10" cy="10" r="8" stroke="#15803D" strokeWidth="1.8" />
      <path d="M7.5 7.5C7.5 6.11929 8.61929 5 10 5C11.3807 5 12.5 6.11929 12.5 7.5C12.5 8.60457 11.7835 9.54012 10.7917 9.86851C10.3452 10.0128 10 10.407 10 10.875V11.5" stroke="#15803D" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="10" cy="14" r="0.75" fill="#15803D" />
    </svg>
  );
}

function LogOutIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 20 20" fill="none">
      <path d="M7 17H4C3.44772 17 3 16.5523 3 16V4C3 3.44772 3.44772 3 4 3H7" stroke="#5E7165" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M13 14L17 10L13 6" stroke="#5E7165" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M17 10H8" stroke="#5E7165" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

interface NavItemDef {
  id: 'dashboard' | 'queue' | 'builder' | 'units' | 'students' | 'audit' | 'settings' | 'activity';
  label: string;
  Icon: React.ComponentType<{ active?: boolean }>;
  badge?: string;
  locked?: boolean;
}

export default function RegistrySidebar({
  activeNav,
  onNavClick,
  isOfficerMode = false,
  onShowToast,
  isFullPage = false,
}: RegistrySidebarProps) {
  // Navigation definitions based on mode
  const adminNavItems: NavItemDef[] = [
    { id: 'dashboard', label: 'Dashboard', Icon: NavDashboardIcon },
    { id: 'queue', label: 'Clearance Queue', Icon: NavQueueIcon, badge: '61' },
    { id: 'builder', label: 'Clearance Builder', Icon: NavBuilderIcon },
    { id: 'units', label: 'Units & Officers', Icon: NavUnitsIcon },
    { id: 'students', label: 'Students', Icon: NavStudentsIcon },
    { id: 'audit', label: 'Audit Log', Icon: NavAuditLogIcon },
    { id: 'settings', label: 'Settings', Icon: NavSettingsIcon },
  ];

  const officerNavItems: NavItemDef[] = [
    { id: 'dashboard', label: 'Dashboard', Icon: NavDashboardIcon },
    { id: 'queue', label: 'Clearance Queue', Icon: NavQueueIcon, badge: '14' },
    { id: 'students', label: 'Students', Icon: NavStudentsIcon },
    { id: 'activity', label: 'My Activity', Icon: NavActivityIcon },
    { id: 'settings', label: 'Settings', Icon: NavSettingsIcon },
  ];

  const officerLockedAdminItems: NavItemDef[] = [
    { id: 'builder', label: 'Clearance Builder', Icon: NavBuilderIcon, locked: true },
    { id: 'units', label: 'Units & Officers', Icon: NavUnitsIcon, locked: true },
    { id: 'audit', label: 'Audit Log', Icon: NavAuditLogIcon, locked: true },
  ];

  const currentNavItems = isOfficerMode ? officerNavItems : adminNavItems;

  return (
    <aside
      className={`bg-[#F7FBF8] border-r border-[#E2EBE5] flex flex-col justify-between shrink-0 select-none overflow-y-auto transition-all ${
        isFullPage
          ? 'w-69.25 h-screen py-5 px-4'
          : 'w-44 lg:w-48 py-3 px-2.5'
      }`}
    >
      {/* Top Section: ClearUs Logo + Staff Profile Card + Nav */}
      <div className={`flex flex-col ${isFullPage ? 'gap-4' : 'gap-2.5'}`}>
        {/* 1. ClearUs Brand Header matching Figma [630:259] / [630:1176] */}
        <div
          className={`flex items-center border-b border-[#E2EBE5] ${
            isFullPage ? 'gap-2.5 px-2 pb-3.5' : 'gap-2 px-1 pb-2'
          }`}
        >
          <ClearUsLogo size={isFullPage ? 28 : 22} />
          <div className="flex flex-col min-w-0">
            <span
              className={`font-bold text-[#13241A] font-jakarta leading-tight truncate ${
                isFullPage ? 'text-[15px]' : 'text-[12px]'
              }`}
            >
              Clear<span className="text-[#15803D]">Us</span>
            </span>
            <span
              className={`text-[#8A9A90] font-sans leading-none truncate ${
                isFullPage ? 'text-[9.5px] mt-1' : 'text-[8px] mt-0.5'
              }`}
            >
              Academic Network
            </span>
          </div>
        </div>

        {/* 2. Staff Profile Card directly below logo matching Figma Frame 22 [630:174] / [630:1067] */}
        <div
          className={`bg-white border border-[#E2EBE5] shadow-2xs flex flex-col ${
            isFullPage
              ? 'rounded-2xl p-3.5 gap-2.5'
              : 'rounded-xl p-2 gap-1.5'
          }`}
        >
          <div className={`flex items-center min-w-0 ${isFullPage ? 'gap-3' : 'gap-2'}`}>
            <div
              className={`relative rounded-full overflow-hidden border-2 border-[#BBF7D0] shrink-0 bg-[#EAF7EE] ${
                isFullPage ? 'w-11 h-11' : 'w-6 h-6 border'
              }`}
            >
              {isOfficerMode ? (
                <Image
                  src="/images/mrs_ngozi_eze.jpg"
                  alt="Mrs. Ngozi Eze"
                  fill
                  className="object-cover"
                  sizes={isFullPage ? '44px' : '24px'}
                />
              ) : (
                <Image
                  src="/images/prof_ibrahim_musa.jpg"
                  alt="Prof. Ibrahim Musa"
                  fill
                  className="object-cover"
                  sizes={isFullPage ? '44px' : '24px'}
                />
              )}
            </div>
            <div className="flex flex-col min-w-0 flex-1">
              <span
                className={`font-bold text-[#13241A] font-jakarta truncate leading-tight ${
                  isFullPage ? 'text-[13px]' : 'text-[10px]'
                }`}
              >
                {isOfficerMode ? 'Mrs. Ngozi Eze' : 'Prof. Ibrahim Musa'}
              </span>
              <span
                className={`text-[#5E7165] truncate leading-tight ${
                  isFullPage ? 'text-[11px] mt-0.5' : 'text-[8px]'
                }`}
              >
                {isOfficerMode ? 'Senior Bursar' : 'Registry Admin'}
              </span>
            </div>
          </div>

          <div
            className={`flex flex-col border-t border-[#E2EBE5]/60 ${
              isFullPage ? 'gap-1.5 pt-1.5' : 'gap-1 pt-0.5'
            }`}
          >
            <span
              className={`text-[#8A9A90] font-mono leading-none truncate ${
                isFullPage ? 'text-[9.5px]' : 'text-[7.5px]'
              }`}
            >
              {isOfficerMode
                ? 'Bursary & Student Accounts'
                : isFullPage
                ? 'Staff ID: DEMO/STAFF/992'
                : 'Staff ID: FUTO/STAFF/992'}
            </span>
            <div>
              <span
                className={`inline-block rounded-full bg-[#15803D] font-bold text-white uppercase tracking-wider leading-none ${
                  isFullPage ? 'px-2 py-0.5 text-[8px]' : 'px-1.5 py-0.5 text-[6.5px]'
                }`}
              >
                {isOfficerMode ? 'OFFICER · BURSARY ONLY' : 'ADMIN · ALL UNITS'}
              </span>
            </div>
          </div>
        </div>

        {/* 3. Navigation Items matching Figma Nav [630:183] / [630:1076] */}
        <nav className={`flex flex-col ${isFullPage ? 'gap-1' : 'gap-0.5 mt-0.5'}`}>
          {currentNavItems.map((item) => {
            const isActive = isOfficerMode ? item.id === 'queue' : activeNav === item.id;
            const Icon = item.Icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (item.id !== 'activity') {
                    onNavClick?.(item.id as "dashboard" | "queue" | "builder" | "units" | "students" | "audit" | "settings");
                  }
                  onShowToast?.(`Opened ${item.label}`);
                }}
                className={`w-full flex items-center justify-between transition-colors font-medium cursor-pointer ${
                  isFullPage
                    ? 'h-10 px-3 rounded-xl text-[13px]'
                    : 'h-7.5 px-2 rounded-lg text-[10.5px]'
                } ${
                  isActive
                    ? 'bg-[#EAF7EE] text-[#15803D] font-bold shadow-2xs'
                    : 'text-[#5E7165] hover:bg-[#F0F5F2] hover:text-[#13241A]'
                }`}
              >
                <div className={`flex items-center min-w-0 ${isFullPage ? 'gap-2.5' : 'gap-2'}`}>
                  <div
                    className={`flex items-center justify-center shrink-0 ${
                      isFullPage ? 'w-4.5 h-4.5' : 'w-3.5 h-3.5'
                    }`}
                  >
                    <Icon active={isActive} />
                  </div>
                  <span className="truncate">{item.label}</span>
                </div>
                {item.badge && (
                  <span
                    className={`rounded-full font-bold shrink-0 ${
                      isFullPage ? 'px-2 py-0.5 text-[10px]' : 'px-1.5 py-0.2 text-[8px]'
                    } ${
                      isActive ? 'bg-[#16A34A] text-white' : 'bg-[#E2EBE5] text-[#5E7165]'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}

          {/* ADMIN ONLY Locked Group for Officer Mode (Step 3) matching Frame 83 [630:1114] */}
          {isOfficerMode && (
            <div
              className={`flex flex-col border-t border-[#E2EBE5] ${
                isFullPage ? 'gap-1 mt-2 pt-2.5' : 'gap-0.5 mt-1 pt-1.5'
              }`}
            >
              <span
                className={`font-bold text-[#8A9A90] uppercase tracking-wider ${
                  isFullPage ? 'text-[9px] px-3 pb-1' : 'text-[7.5px] px-2 pb-0.5'
                }`}
              >
                ADMIN ONLY
              </span>
              {officerLockedAdminItems.map((item) => {
                const Icon = item.Icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() =>
                      onShowToast?.('Admin only: clearance configuration is managed by Registry')
                    }
                    className={`w-full flex items-center justify-between text-[#8A9A90] hover:bg-[#F0F5F2]/60 cursor-not-allowed transition-colors ${
                      isFullPage
                        ? 'h-9 px-3 rounded-xl text-[12px]'
                        : 'h-7 px-2 rounded-lg text-[10px]'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0 opacity-60">
                      <div
                        className={`flex items-center justify-center shrink-0 ${
                          isFullPage ? 'w-4.5 h-4.5' : 'w-3.5 h-3.5'
                        }`}
                      >
                        <Icon active={false} />
                      </div>
                      <span className="truncate">{item.label}</span>
                    </div>
                    <LockIcon />
                  </button>
                );
              })}
            </div>
          )}
        </nav>
      </div>

      {/* Bottom Section: Need help? Card + Log out matching Figma Frame 3 [630:226] / [630:1143] */}
      <div
        className={`flex flex-col border-t border-[#E2EBE5] ${
          isFullPage ? 'gap-3 pt-4 mt-3' : 'gap-2 pt-3 mt-2'
        }`}
      >
        {/* Help Card */}
        <div
          className={`relative overflow-hidden border border-[#BBF7D0] ${
            isFullPage ? 'rounded-2xl p-3.5' : 'rounded-xl p-2.5'
          }`}
          style={{
            background: 'linear-gradient(145deg, #D1FAE5 0%, #A7F3D0 50%, #6EE7B7 100%)',
          }}
        >
          {/* Decorative blur elements matching dashboard sidebar */}
          <div className="bg-[#76DD99] w-10 h-10 rounded-full blur-md absolute -top-3 -left-3 pointer-events-none" />
          <div className="bg-[#76DD99] w-10 h-10 rounded-full blur-md absolute -bottom-3 -right-3 pointer-events-none" />

          <div className={`relative z-10 flex flex-col ${isFullPage ? 'gap-2' : 'gap-1.5'}`}>
            <div className="flex items-center gap-1.5">
              <HelpIcon />
              <span
                className={`font-bold text-[#13241A] font-jakarta ${
                  isFullPage ? 'text-[12px]' : 'text-[10px]'
                }`}
              >
                Need help?
              </span>
            </div>
            <p
              className={`text-[#374151] ${
                isFullPage ? 'text-[10.5px] leading-snug' : 'text-[8.5px] leading-tight'
              }`}
            >
              Question about a submission? Contact the Registry.
            </p>
            <button
              type="button"
              onClick={() => onShowToast?.('Opening Registry Contact...')}
              className={`w-full bg-[#13241A] text-white font-semibold hover:bg-[#0D1A12] transition-colors cursor-pointer text-center ${
                isFullPage
                  ? 'py-1.5 text-[10.5px] rounded-xl mt-1'
                  : 'py-1 text-[9px] rounded-lg mt-0.5'
              }`}
            >
              Contact Registry
            </button>
          </div>
        </div>

        {/* Log out Row */}
        <button
          type="button"
          onClick={() => onShowToast?.('Logging out of demo workspace...')}
          className={`flex items-center gap-2 text-[#33463A] hover:text-[#13241A] hover:bg-[#E2EBE5]/40 rounded-xl transition-colors cursor-pointer w-full ${
            isFullPage ? 'px-2.5 py-2 text-[12.5px]' : 'px-1.5 py-1 text-[10.5px]'
          }`}
        >
          <LogOutIcon />
          <span className="font-medium">Log out</span>
        </button>
      </div>
    </aside>
  );
}
