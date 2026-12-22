export const banks: { code: string; name: string }[] = [
  { code: "001", name: "Banco do Brasil" },
  { code: "004", name: "Banco do Nordeste" },
  { code: "021", name: "Banestes" },
  { code: "033", name: "Santander" },
  { code: "037", name: "Banpará" },
  { code: "041", name: "Banrisul" },
  { code: "047", name: "Banese" },
  { code: "070", name: "BRB" },
  { code: "077", name: "Banco Inter" },
  { code: "102", name: "XP Investimentos" },
  { code: "104", name: "Caixa Econômica Federal" },
  { code: "136", name: "Unicred" },
  { code: "197", name: "Stone" },
  { code: "208", name: "BTG Pactual" },
  { code: "212", name: "Banco Original" },
  { code: "237", name: "Bradesco" },
  { code: "260", name: "Nubank" },
  { code: "290", name: "PagBank" },
  { code: "318", name: "Banco BMG" },
  { code: "323", name: "Mercado Pago" },
  { code: "336", name: "C6 Bank" },
  { code: "341", name: "Itaú Unibanco" },
  { code: "364", name: "Efí" },
  { code: "380", name: "PicPay" },
  { code: "389", name: "Banco Mercantil" },
  { code: "403", name: "Cora" },
  { code: "422", name: "Banco Safra" },
  { code: "623", name: "Banco Pan" },
  { code: "633", name: "Banco Rendimento" },
  { code: "655", name: "Banco BV" },
  { code: "707", name: "Banco Daycoval" },
  { code: "748", name: "Sicredi" },
  { code: "756", name: "Sicoob" },
];

export const states = ["AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO", "MA", "MT", "MS", "MG", "PA", "PB", "PR", "PE", "PI", "RJ", "RN", "RS", "RO", "RR", "SC", "SP", "SE", "TO"];

export interface SignupData {
  method: "email" | "google" | "apple";
  name: string;
  email: string;
  password: string;
  cpf: string;
  birthDate: string;
  phone: string;
  profession: string;
  income: string;
  cep: string;
  street: string;
  number: string;
  complement: string;
  district: string;
  city: string;
  state: string;
  reference: string;
  bankCode: string;
  branch: string;
  branchDigit: string;
  account: string;
  accountDigit: string;
  accountType: "checking" | "savings";
}

export const emptySignup: SignupData = {
  method: "email", name: "", email: "", password: "", cpf: "", birthDate: "", phone: "", profession: "", income: "",
  cep: "", street: "", number: "", complement: "", district: "", city: "", state: "", reference: "",
  bankCode: "", branch: "", branchDigit: "", account: "", accountDigit: "", accountType: "checking",
};

export const digits = (v: string) => v.replace(/\D/g, "");

export const maskCpf = (v: string) => {
  const d = digits(v).slice(0, 11);
  return d.replace(/(\d{3})(\d)/, "$1.$2").replace(/(\d{3})(\d)/, "$1.$2").replace(/(\d{3})(\d{1,2})$/, "$1-$2");
};

export const maskDate = (v: string) => {
  const d = digits(v).slice(0, 8);
  return d.replace(/(\d{2})(\d)/, "$1/$2").replace(/(\d{2})(\d)/, "$1/$2");
};

export const maskPhone = (v: string) => {
  const d = digits(v).slice(0, 11);
  if (d.length <= 2) return d;
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
};

export const maskCep = (v: string) => {
  const d = digits(v).slice(0, 8);
  return d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d;
};

export const maskMoney = (v: string) => {
  const d = digits(v).slice(0, 10);
  if (!d) return "";
  return (Number(d) / 100).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

export const moneyToNumber = (v: string) => Number(digits(v)) / 100;

const validCpf = (raw: string) => {
  const c = digits(raw);
  if (!/^\d{11}$/.test(c) || /^(\d)\1{10}$/.test(c)) return false;
  const dv = (len: number) => {
    const sum = Array.from({ length: len }, (_, i) => Number(c[i]) * (len + 1 - i)).reduce((a, b) => a + b, 0);
    const r = (sum * 10) % 11;
    return r === 10 ? 0 : r;
  };
  return dv(9) === Number(c[9]) && dv(10) === Number(c[10]);
};

const validDate = (v: string) => {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(v);
  if (!m) return false;
  const [d, mo, y] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const dt = new Date(y, mo - 1, d);
  const age = (Date.now() - dt.getTime()) / 31557600000;
  return dt.getDate() === d && dt.getMonth() === mo - 1 && y > 1900 && age >= 18;
};

export type Errors = Partial<Record<keyof SignupData, string>>;

export function validateAccount(d: SignupData, confirm: string, terms: boolean): Errors & { terms?: string; confirm?: string } {
  const e: Errors & { terms?: string; confirm?: string } = {};
  if (d.name.trim().split(/\s+/).length < 2) e.name = "Informe nome e sobrenome.";
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(d.email)) e.email = "Informe um e-mail válido.";
  if (d.password.length < 8) e.password = "Mínimo de 8 caracteres.";
  if (confirm !== d.password) e.confirm = "As senhas não coincidem.";
  if (!terms) e.terms = "Aceite os termos para continuar.";
  return e;
}

export function validatePersonal(d: SignupData): Errors {
  const e: Errors = {};
  if (d.name.trim().split(/\s+/).length < 2) e.name = "Informe nome e sobrenome.";
  if (!validCpf(d.cpf)) e.cpf = "Informe um CPF válido.";
  if (!validDate(d.birthDate)) e.birthDate = "Informe uma data válida (maior de 18 anos).";
  if (![10, 11].includes(digits(d.phone).length)) e.phone = "Informe DDD e telefone.";
  if (d.profession.trim().length < 2) e.profession = "Informe sua profissão.";
  if (moneyToNumber(d.income) <= 0) e.income = "Informe sua renda mensal.";
  return e;
}

export function validateAddress(d: SignupData): Errors {
  const e: Errors = {};
  if (digits(d.cep).length !== 8) e.cep = "CEP com 8 dígitos.";
  if (d.street.trim().length < 2) e.street = "Informe o logradouro.";
  if (!d.number.trim()) e.number = "Informe o número.";
  if (d.district.trim().length < 2) e.district = "Informe o bairro.";
  if (d.city.trim().length < 2) e.city = "Informe a cidade.";
  if (!states.includes(d.state.toUpperCase())) e.state = "UF inválida.";
  return e;
}

export function validateBank(d: SignupData): Errors {
  const e: Errors = {};
  if (!banks.some((b) => b.code === d.bankCode)) e.bankCode = "Escolha o banco.";
  if (digits(d.branch).length < 3 || digits(d.branch).length > 5) e.branch = "Agência de 3 a 5 dígitos.";
  if (digits(d.account).length < 3) e.account = "Informe o número da conta.";
  if (!d.accountDigit.trim()) e.accountDigit = "Dígito.";
  return e;
}
