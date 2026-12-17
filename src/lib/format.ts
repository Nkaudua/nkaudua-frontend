export const naira = (n: number) => '₦' + n.toLocaleString('en-NG');

export const cn = (...classes: Array<string | false | null | undefined>) => classes.filter(Boolean).join(' ');
