import React, { useEffect, useRef, useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
  StyleSheet,
} from "react-native";
import { Session } from "@supabase/supabase-js";
import { api, client, forget, remember, restore } from "./auth";
import type { Role } from "./rules";
type Page =
  | "login"
  | "signup"
  | "recover"
  | "confirm"
  | "reset"
  | "profile"
  | "jobs"
  | "delete";
type Profile = { kind: Role; display_name: string };
type Job = {
  id: string;
  title: string;
  city: string;
  rate: number;
  company_name: string;
};
type Candidate = { job_id: string; worker_name: string };
class Notice extends Error {}
function must<T extends { data: unknown; error: unknown }>(
  result: T,
): NonNullable<T["data"]> {
  if (result.error) throw result.error;
  return result.data as NonNullable<T["data"]>;
}
function reason(e: any) {
  if (e instanceof Notice) return e.message;
  if (e?.status === 429)
    return "Demasiadas tentativas. Aguarda alguns minutos.";
  if (e?.code === "23505") return "Este registo já existe. Atualiza a lista.";
  if (e?.code === "email_not_confirmed")
    return "Confirma o e-mail antes de entrar.";
  if (e?.code === "invalid_credentials")
    return "Verifica o e-mail e a palavra-passe.";
  if (e?.code === "weak_password")
    return "Escolhe uma palavra-passe mais forte.";
  if (e?.code === "otp_expired")
    return "A ligação expirou ou já foi utilizada. Pede outra.";
  return "Não foi possível concluir. Verifica os dados e a ligação e tenta novamente.";
}
export default function Accounts({ demo }: { demo: () => void }) {
  const [page, setPage] = useState<Page>("login"),
    [busy, loading] = useState(true),
    [error, fail] = useState("");
  const guard = useRef(false);
  const [email, mail] = useState(""),
    [password, pass] = useState(""),
    [name, rename] = useState(""),
    [role, choose] = useState<Role>("trabalhador"),
    [link, paste] = useState("");
  const [profile, setProfile] = useState<Profile | null>(null),
    [jobs, setJobs] = useState<Job[]>([]),
    [candidates, setCandidates] = useState<Candidate[]>([]);
  const [title, setTitle] = useState(""),
    [city, setCity] = useState(""),
    [rate, setRate] = useState("");
  const company = profile?.kind === "empresa";
  function go(p: Page) {
    fail("");
    pass("");
    paste("");
    setPage(p);
  }
  function clear() {
    setProfile(null);
    setJobs([]);
    setCandidates([]);
    rename("");
    mail("");
    choose("trabalhador");
    setCity("");
    setTitle("");
    setRate("");
    go("login");
  }
  async function run(fn: () => Promise<void>) {
    if (guard.current) return;
    guard.current = true;
    loading(true);
    fail("");
    try {
      await fn();
    } catch (e) {
      fail(reason(e));
    } finally {
      guard.current = false;
      loading(false);
    }
  }
  async function refresh() {
    const list = must(
      await client
        .from("turno_jobs")
        .select("id,title,city,rate,company_name")
        .order("created_at", { ascending: false }),
    );
    const applications = must(
      await client
        .from("turno_candidates")
        .select("job_id,worker_name")
        .order("created_at"),
    );
    setJobs(list || []);
    setCandidates(applications || []);
  }
  async function enter(session: Session | null) {
    if (!session) throw new Notice("Inicia sessão novamente.");
    const { user } = session;
    mail(user.email || "");
    const existing = must(
      await client
        .from("turno_profiles")
        .select("display_name,kind")
        .eq("id", user.id)
        .maybeSingle(),
    );
    await remember(session.refresh_token);
    if (!existing) {
      rename(
        typeof user.user_metadata.display_name === "string"
          ? user.user_metadata.display_name
          : "",
      );
      choose(user.user_metadata.kind === "empresa" ? "empresa" : "trabalhador");
      go("profile");
      return;
    }
    setProfile(existing);
    go("jobs");
    await refresh();
  }
  useEffect(() => {
    const { data } = client.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") clear();
    });
    void run(async () => {
      const s = await restore();
      if (s) await enter(s);
    });
    return () => data.subscription.unsubscribe();
  }, []);
  function button(
    label: string,
    fn: () => void,
    secondary = false,
    red = false,
  ) {
    return (
      <Pressable
        key={label}
        disabled={busy}
        accessibilityRole="button"
        onPress={fn}
        style={({ pressed }) => [
          s.button,
          secondary && s.soft,
          red && { backgroundColor: "#ae2938" },
          (pressed || busy) && { opacity: 0.55 },
        ]}
      >
        <Text style={[s.label, secondary && { color: "#174bc0" }]}>
          {label}
        </Text>
      </Pressable>
    );
  }
  function field(
    label: string,
    value: string,
    set: (v: string) => void,
    type: "email" | "password" | "number" | "text" | "link" = "text",
    limit = 80,
  ) {
    return (
      <View style={{ gap: 6 }}>
        <Text style={s.caption}>{label}</Text>
        <TextInput
          accessibilityLabel={label}
          editable={!busy}
          value={value}
          onChangeText={set}
          autoCapitalize={type === "text" ? "sentences" : "none"}
          autoCorrect={false}
          secureTextEntry={type === "password" || type === "link"}
          keyboardType={
            type === "email"
              ? "email-address"
              : type === "number"
                ? "decimal-pad"
                : "default"
          }
          maxLength={limit}
          style={s.field}
        />
      </View>
    );
  }
  const picker = (
    <>
      <View style={s.row}>
        {button(
          "Trabalhador",
          () => choose("trabalhador"),
          role !== "trabalhador",
        )}
        {button("Empresa", () => choose("empresa"), role !== "empresa")}
      </View>
      {field(
        role === "empresa" ? "Nome da empresa" : "Nome a apresentar",
        name,
        rename,
      )}
      <Text style={s.copy}>
        {role === "empresa"
          ? "O nome aparece nas ofertas."
          : "O nome será partilhado com a empresa quando te candidatares."}
      </Text>
    </>
  );
  function validName() {
    if (name.trim().length < 2)
      throw new Notice("Indica um nome com pelo menos duas letras.");
  }
  async function submit() {
    const address = email.trim().toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(address))
      throw new Notice("Indica um e-mail válido.");
    if (page === "recover") {
      must(await client.auth.resetPasswordForEmail(address));
      go("reset");
      return;
    }
    if (page === "signup") {
      validName();
      if (password.length < 10)
        throw new Notice("Usa pelo menos 10 caracteres.");
      const result = must(
        await client.auth.signUp({
          email: address,
          password,
          options: { data: { display_name: name.trim(), kind: role } },
        }),
      );
      if (result.session) await enter(result.session);
      else go("confirm");
      return;
    }
    const result = must(
      await client.auth.signInWithPassword({ email: address, password }),
    );
    await enter(result.session);
  }
  async function verify() {
    const reset = page === "reset";
    if (reset && password.length < 10)
      throw new Notice("Usa pelo menos 10 caracteres.");
    const type = reset ? "recovery" : "signup";
    const value = link.trim();
    let session;
    if (/^\d{6,10}$/.test(value)) {
      session = must(
        await client.auth.verifyOtp({
          email: email.trim().toLowerCase(),
          token: value,
          type: reset ? "recovery" : "email",
        }),
      ).session;
    } else {
      let url;
      try {
        url = new URL(value);
      } catch {
        throw new Notice("Copia a ligação completa do e-mail da Turno.");
      }
      const hash = url.searchParams.get("token");
      if (
        url.origin !== api ||
        url.pathname !== "/auth/v1/verify" ||
        url.searchParams.get("type") !== type ||
        !hash
      )
        throw new Notice("Verifica se copiaste a ligação correta da Turno.");
      session = must(
        await client.auth.verifyOtp({ token_hash: hash, type }),
      ).session;
    }
    if (
      !session ||
      session.user.email?.toLowerCase() !== email.trim().toLowerCase()
    ) {
      await forget();
      throw new Notice("Confirma o endereço de e-mail.");
    }
    if (reset) {
      must(await client.auth.updateUser({ password }));
      await forget();
      clear();
      Alert.alert(
        "Palavra-passe atualizada",
        "Entra com a nova palavra-passe.",
      );
      return;
    }
    await enter(session);
  }
  async function finish() {
    validName();
    const { user } = must(await client.auth.getUser());
    if (!user) throw new Notice("Inicia sessão novamente.");
    must(
      await client
        .from("turno_profiles")
        .insert({ id: user.id, kind: role, display_name: name.trim() }),
    );
    await enter(must(await client.auth.getSession()).session);
  }
  async function leave() {
    await forget();
    clear();
  }
  async function publish() {
    const amount = Number(rate.replace(",", "."));
    if (
      title.trim().length < 2 ||
      city.trim().length < 2 ||
      !/^\d{1,4}([.,]\d{1,2})?$/.test(rate) ||
      amount <= 0 ||
      amount > 9999
    )
      throw new Notice("Verifica a função, a cidade e a tarifa.");
    must(
      await client.from("turno_jobs").insert({
        title: title.trim(),
        city: city.trim(),
        rate: amount,
        company_name: profile!.display_name,
      }),
    );
    setTitle("");
    setRate("");
    setCity("");
    await refresh();
  }
  async function apply(job: Job) {
    must(
      await client
        .from("turno_candidates")
        .insert({ job_id: job.id, worker_name: profile!.display_name }),
    );
    await refresh();
  }
  function remove() {
    if (!password) {
      fail("Introduz a palavra-passe atual.");
      return;
    }
    Alert.alert(
      "Eliminar definitivamente?",
      "A tua conta, o perfil e as tuas " +
        (company ? "ofertas e respetivas candidaturas" : "candidaturas") +
        " serão apagados. Esta ação é irreversível.",
      [
        { text: "Cancelar" },
        {
          text: "Eliminar conta",
          style: "destructive",
          onPress: () =>
            run(async () => {
              const result = await client.functions.invoke(
                "delete-own-account",
                { body: { password, confirm: "ELIMINAR" } },
              );
              pass("");
              if (result.error || !result.data?.deleted)
                throw new Notice(
                  "Eliminação recusada. Verifica a palavra-passe e a sessão.",
                );
              await leave();
              Alert.alert("Conta eliminada");
            }),
        },
      ],
    );
  }
  const login = page === "login",
    signup = page === "signup",
    recover = page === "recover";
  const headings = {
    login: "Entrar na Turno",
    signup: "Criar conta",
    recover: "Recuperar acesso",
    confirm: "Confirma o e-mail",
    reset: "Nova palavra-passe",
    profile: "Confirma o teu perfil",
    jobs: company ? "As minhas ofertas" : "Explorar ofertas",
    delete: "Eliminar conta",
  };
  return (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={s.wrap}
    >
      <Text style={s.brand}>turno.</Text>
      {profile && (
        <Text style={s.caption}>
          {company ? "EMPRESA" : "TRABALHADOR"} · {profile.display_name}
        </Text>
      )}
      <Text style={s.h}>{headings[page]}</Text>
      {!!error && (
        <Text
          accessibilityRole="alert"
          style={{ color: "#a32736", fontSize: 16 }}
        >
          {error}
        </Text>
      )}
      {busy && (
        <Text accessibilityLiveRegion="polite" style={s.copy}>
          A atualizar…
        </Text>
      )}
      {(login || signup || recover) && (
        <View style={s.card}>
          {signup && picker}
          {field("E-mail", email, mail, "email", 254)}
          {!recover &&
            field(
              signup ? "Palavra-passe (mínimo 10 caracteres)" : "Palavra-passe",
              password,
              pass,
              "password",
              128,
            )}
          {button(
            login ? "Entrar" : signup ? "Criar conta" : "Enviar e-mail",
            () => run(submit),
          )}
          {login ? (
            <>
              {button("Criar conta", () => go("signup"), true)}
              {button("Esqueci-me da palavra-passe", () => go("recover"), true)}
              {button("Abrir demonstração por código", demo, true)}
            </>
          ) : (
            button("Voltar ao início", () => go("login"), true)
          )}
        </View>
      )}
      {(page === "reset" || page === "confirm") && (
        <View style={s.card}>
          <Text style={s.copy}>
            Se receberes um e-mail em {email}, mantém premido o botão do e-mail
            e copia a ligação sem a abrir. Cola-a apenas aqui. Se recebeste um
            código, usa-o em alternativa.
          </Text>
          {field("Ligação ou código do e-mail", link, paste, "link", 4096)}
          {page === "reset" &&
            field(
              "Nova palavra-passe (mínimo 10 caracteres)",
              password,
              pass,
              "password",
              128,
            )}
          {button("Confirmar", () => run(verify))}
          {page === "confirm" &&
            button(
              "Reenviar e-mail",
              () =>
                run(async () => {
                  must(
                    await client.auth.resend({
                      type: "signup",
                      email: email.trim(),
                    }),
                  );
                  Alert.alert("Verifica o e-mail");
                }),
              true,
            )}
          {button("Voltar a entrar", () => go("login"), true)}
        </View>
      )}
      {page === "profile" && (
        <View style={s.card}>
          {picker}
          <Text style={s.copy}>
            O tipo de conta fica definido ao confirmar.
          </Text>
          {button("Confirmar perfil", () => run(finish))}
          {button("Sair", () => run(leave), true)}
        </View>
      )}
      {page === "jobs" && (
        <>
          {company && (
            <View style={s.card}>
              <Text style={s.bold}>Nova oferta</Text>
              {field("Função", title, setTitle)}
              {field("Cidade", city, setCity, "text", 50)}
              {field("Tarifa em €/h", rate, setRate, "number", 7)}
              {button("Publicar oferta", () => run(publish))}
            </View>
          )}
          {button("Atualizar lista", () => run(refresh), true)}
          {!jobs.length && !busy && (
            <Text style={s.copy}>
              {company
                ? "Publica a primeira oferta para receber candidaturas."
                : "Ainda não há ofertas. Volta a consultar a lista mais tarde."}
            </Text>
          )}
          {jobs.map((j) => {
            const list = candidates.filter((c) => c.job_id === j.id);
            return (
              <View key={j.id} style={s.card}>
                <Text style={s.bold}>{j.title}</Text>
                <Text style={s.copy}>
                  {j.company_name} · {j.city} · {j.rate} €/h
                </Text>
                {company ? (
                  <Text style={s.caption}>
                    {list.length
                      ? "Candidaturas por ordem de inscrição\n" +
                        list
                          .map((c, i) => i + 1 + ". " + c.worker_name)
                          .join("\n")
                      : "Sem candidaturas"}
                  </Text>
                ) : list.length ? (
                  <Text style={s.caption}>Candidatura enviada</Text>
                ) : (
                  button("Candidatar-me", () => run(() => apply(j)))
                )}
              </View>
            );
          })}
          <View style={s.card}>
            <Text style={s.caption}>{email}</Text>
            {button("Terminar sessão", () => run(leave), true)}
            {button("Eliminar conta", () => go("delete"), true)}
          </View>
        </>
      )}
      {page === "delete" && (
        <View style={s.card}>
          <Text style={s.copy}>{email}</Text>
          {field("Palavra-passe atual", password, pass, "password", 128)}
          {button("Cancelar", () => go("jobs"), true)}
          {button("Eliminar a minha conta", remove, false, true)}
        </View>
      )}
    </ScrollView>
  );
}
const s = StyleSheet.create({
  wrap: {
    width: "100%",
    maxWidth: 620,
    alignSelf: "center",
    gap: 16,
    padding: 20,
    paddingBottom: 64,
  },
  brand: {
    fontSize: 34,
    color: "#1859df",
    letterSpacing: -1.6,
    fontWeight: "900",
  },
  h: { fontSize: 26, fontWeight: "800", color: "#17243a" },
  bold: { fontSize: 19, fontWeight: "700", color: "#17243a" },
  card: { backgroundColor: "white", padding: 18, gap: 14, borderRadius: 18 },
  row: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  caption: {
    color: "#253954",
    fontWeight: "600",
    fontSize: 15,
    lineHeight: 22,
  },
  copy: { color: "#52627b", fontSize: 16, lineHeight: 23 },
  button: {
    backgroundColor: "#1859df",
    minHeight: 48,
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  soft: { backgroundColor: "#eaf1ff" },
  label: {
    fontSize: 16,
    fontWeight: "700",
    color: "white",
    textAlign: "center",
  },
  field: {
    minHeight: 48,
    color: "#17243a",
    borderColor: "#b9c9df",
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    fontSize: 16,
  },
});
