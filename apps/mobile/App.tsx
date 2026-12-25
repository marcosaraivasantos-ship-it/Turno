import Accounts from "./Accounts";
import React, { useEffect, useRef, useState } from "react";
import {
  Alert,
  AppState,
  Button as NativeButton,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  StatusBar,
} from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { CameraView, useCameraPermissions } from "expo-camera";
import * as Location from "expo-location";
import * as Calendar from "expo-calendar";
import * as Bio from "expo-local-authentication";
import * as Notifications from "expo-notifications";
import Constants from "expo-constants";
import QRCode from "react-native-qrcode-svg";
import Storage from "@react-native-async-storage/async-storage";
import { near, Role, Snapshot } from "./rules";
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});
const endpoint = process.env.EXPO_PUBLIC_API_URL || "http://127.0.0.1:8787";
const clock = (time: number) =>
  new Date(time).toLocaleTimeString("pt-PT", {
    hour: "2-digit",
    minute: "2-digit",
  });
const warn = (message: string) => Alert.alert("Turno", message);
function Action({
  name,
  run,
  light = false,
}: {
  name: string;
  run: () => void;
  light?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={run}
      style={({ pressed }) => [
        s.action,
        light && s.light,
        pressed && { opacity: 0.6 },
      ]}
    >
      <Text style={[s.label, light && { color: "#164ec4" }]}>{name}</Text>
    </Pressable>
  );
}
export default function App() {
  const [demo, setDemo] = useState(false);
  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1, backgroundColor: "#f4f6fa" }}>
        <StatusBar barStyle="dark-content" />
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          {demo ? (
            <Screen back={() => setDemo(false)} />
          ) : (
            <Accounts demo={() => setDemo(true)} />
          )}
        </KeyboardAvoidingView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
function Screen({ back }: { back: () => void }) {
  const [key, setKey] = useState(""),
    [data, set] = useState<(Snapshot & { role: Role }) | null>(null);
  const [tab, go] = useState("Turno"),
    [locked, lock] = useState(false),
    [bio, enable] = useState(false);
  const [camera, request] = useCameraPermissions(),
    [scan, show] = useState(false);
  const [error, fail] = useState(""),
    [message, write] = useState(""),
    [title, name] = useState(""),
    [city, town] = useState(""),
    [rate, pay] = useState("");
  const busy = useRef(false),
    seq = useRef(0);
  const worker = data?.role === "trabalhador";
  async function perform(fn: () => Promise<void>) {
    if (busy.current) return;
    busy.current = true;
    try {
      await fn();
    } catch (e) {
      warn(
        e instanceof Failure
          ? e.message
          : "Não foi possível concluir. Verifica a ligação e as permissões e tenta novamente.",
      );
    } finally {
      busy.current = false;
    }
  }
  async function sync(body?: object) {
    const version = ++seq.current;
    const controller = new AbortController(),
      timeout = setTimeout(() => controller.abort(), 10000);
    try {
      const r = await fetch(endpoint + "/", {
        method: body ? "POST" : "GET",
        headers: {
          Authorization: "Bearer " + key.trim(),
          "Content-Type": "application/json",
        },
        body: body
          ? JSON.stringify({ ...body, id: Date.now() + "-" + Math.random() })
          : undefined,
        signal: controller.signal,
      });
      if (!r.ok)
        throw new Failure(
          r.status === 401
            ? "Código de acesso inválido ou sessão expirada."
            : "Ação recusada. Verifica os dados ou pede um novo QR.",
        );
      const value = await r.json();
      if (version === seq.current) {
        set(value);
        fail("");
        return value.role as Role;
      }
    } finally {
      clearTimeout(timeout);
    }
  }
  useEffect(() => {
    if (!data || locked) return;
    const interval = setInterval(() => {
      if (!busy.current && AppState.currentState === "active")
        sync().catch(() =>
          fail("Sem atualização. Verifica a ligação ou volta a entrar."),
        );
    }, 3000);
    return () => clearInterval(interval);
  }, [!!data, locked]);
  useEffect(() => {
    const sub = AppState.addEventListener("change", (next) => {
      if (next === "background") {
        show(false);
        if (bio) lock(true);
      }
    });
    return () => sub.remove();
  }, [bio]);
  async function identify() {
    if (!(await Bio.hasHardwareAsync()) || !(await Bio.isEnrolledAsync()))
      throw new Failure("Configura primeiro a biometria do dispositivo.");
    const result = await Bio.authenticateAsync({
      promptMessage: "Desbloquear Turno",
      disableDeviceFallback: true,
      cancelLabel: "Cancelar",
    });
    if (!result.success)
      throw new Failure("Autenticação cancelada ou indisponível.");
  }
  function leave() {
    if (busy.current) return;
    seq.current++;
    set(null);
    setKey("");
    write("");
    town("");
    pay("");
    name("");
    fail("");
    lock(false);
    enable(false);
    go("Turno");
    show(false);
  }
  async function login() {
    if (
      !/^https:\/\//.test(endpoint) &&
      !/^http:\/\/(127\.0\.0\.1|localhost|10\.0\.2\.2):\d+$/.test(endpoint)
    )
      throw new Failure("Usa HTTPS para ligar ao servidor.");
    const prefs = JSON.parse((await Storage.getItem("turno-prefs")) || "{}");
    if (prefs.bio) await identify();
    enable(!!prefs.bio);
    const role = await sync();
    if (role === "trabalhador") {
      town(prefs.city || "");
      pay(prefs.rate || "");
    }
  }
  if (locked)
    return (
      <View style={s.card}>
        <Text style={s.h}>Sessão bloqueada</Text>
        <Action
          name="Desbloquear"
          run={() =>
            perform(async () => {
              await identify();
              lock(false);
            })
          }
        />
        <Action light name="Sair" run={leave} />
      </View>
    );
  if (!data)
    return (
      <ScrollView
        contentContainerStyle={s.wrap}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={s.brand}>turno.</Text>
        <Action light name="Voltar às contas" run={back} />
        <View style={s.card}>
          <Text style={s.strong}>Entrar na demonstração</Text>
          <Text style={s.copy}>
            Usa o código de trabalhador ou de empresa fornecido pelo servidor de
            teste. Usa apenas dados fictícios.
          </Text>
          <TextInput
            style={s.field}
            placeholder="Código de acesso"
            accessibilityLabel="Código de acesso"
            secureTextEntry
            autoCapitalize="none"
            value={key}
            onChangeText={setKey}
            autoCorrect={false}
          />
          <Action name="Entrar" run={() => perform(login)} />
        </View>
      </ScrollView>
    );
  const { shift, entry, exit, locationAt } = data;
  async function gps() {
    const p = await Location.requestForegroundPermissionsAsync();
    if (!p.granted)
      throw new Failure("Localização recusada. Podes continuar a usar o QR.");
    const { coords } = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.High,
    });
    if (!near(coords, shift.point, coords.accuracy))
      throw new Failure(
        "Fora do raio de 150 m ou sinal impreciso. Tenta novamente no local.",
      );
    await sync({ type: "near" });
  }
  async function alerts(on: boolean) {
    const minimum = Number(rate.replace(",", "."));
    if (on && (!Number.isFinite(minimum) || minimum < 0))
      throw new Failure("Indica uma tarifa mínima válida.");
    let push;
    if (on) {
      const projectId =
        Constants.easConfig?.projectId ||
        Constants.expoConfig?.extra?.eas?.projectId;
      if (!projectId)
        throw new Failure(
          "Os alertas remotos requerem uma compilação com projeto Expo configurado.",
        );
      if (Platform.OS === "android")
        await Notifications.setNotificationChannelAsync("ofertas", {
          name: "Novos trabalhos",
          importance: Notifications.AndroidImportance.HIGH,
        });
      if (!(await Notifications.requestPermissionsAsync()).granted)
        throw new Failure(
          "Autoriza notificações nas definições do dispositivo.",
        );
      push = (await Notifications.getExpoPushTokenAsync({ projectId })).data;
    }
    await sync({ type: "alerts", push, minimum, city: city.trim() });
    await Storage.mergeItem(
      "turno-prefs",
      JSON.stringify({ worker: true, city, rate }),
    );
    warn(
      on
        ? "Preferências enviadas ao servidor de teste."
        : "Alertas desativados.",
    );
  }
  return (
    <ScrollView
      contentContainerStyle={s.wrap}
      keyboardShouldPersistTaps="handled"
    >
      <View style={s.row}>
        <Text style={s.brand}>turno.</Text>
        <Text style={s.copy}>Demo · {data.role}</Text>
        <NativeButton title="Sair" onPress={leave} />
      </View>
      <View style={s.row}>
        {["Turno", "Chat", "Ofertas", "Perfil"].map((t) => (
          <Action
            key={t}
            light={tab !== t}
            name={t}
            run={() => {
              go(t);
              show(false);
            }}
          />
        ))}
      </View>
      {!!error && (
        <Text accessibilityRole="alert" style={{ color: "#a63230" }}>
          {error}
        </Text>
      )}
      {tab === "Turno" && (
        <>
          <View style={s.hero}>
            <Text style={s.tag}>
              {exit ? "CONCLUÍDO" : entry ? "EM CURSO" : "CONFIRMADO"}
            </Text>
            <Text style={[s.h, { color: "white" }]}>{shift.title}</Text>
            <Text style={s.white}>{shift.place}</Text>
            <Text style={s.white}>
              {new Date(shift.start).toLocaleDateString("pt-PT")} ·{" "}
              {clock(shift.start)} – {clock(shift.end)}
            </Text>
          </View>
          <View style={s.card}>
            <Text style={s.strong}>Registo de presença</Text>
            <Text style={s.copy}>
              Entrada · {entry ? clock(entry) : "Por registar"} Saída ·{" "}
              {exit ? clock(exit) : "Por registar"}
            </Text>
            {locationAt && (
              <Text style={s.copy}>
                Proximidade declarada às {clock(locationAt)}
              </Text>
            )}
            {!exit &&
              (worker ? (
                <>
                  {scan && camera?.granted ? (
                    <>
                      <CameraView
                        style={{ height: 260 }}
                        barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
                        onBarcodeScanned={({ data: qr }) =>
                          perform(async () => {
                            show(false);
                            await sync({ type: entry ? "exit" : "entry", qr });
                          })
                        }
                      />
                      <Action
                        light
                        name="Cancelar leitura"
                        run={() => show(false)}
                      />
                    </>
                  ) : (
                    <Action
                      name={
                        entry
                          ? "Registar saída por QR"
                          : "Registar entrada por QR"
                      }
                      run={() =>
                        perform(async () => {
                          if (camera?.granted || (await request()).granted)
                            show(true);
                          else
                            warn(
                              "Autoriza a câmara nas definições para ler o QR.",
                            );
                        })
                      }
                    />
                  )}
                  {!locationAt && (
                    <Action
                      light
                      name="Confirmar proximidade"
                      run={() =>
                        Alert.alert(
                          "Confirmar presença?",
                          "A posição é usada uma vez no dispositivo. A empresa verá apenas a confirmação e a hora.",
                          [
                            { text: "Cancelar" },
                            { text: "Confirmar", onPress: () => perform(gps) },
                          ],
                        )
                      }
                    />
                  )}
                </>
              ) : data.qr ? (
                <View style={{ alignItems: "center", gap: 12 }}>
                  <QRCode value={data.qr} size={190} />
                  <Text style={s.copy}>
                    QR de {entry ? "saída" : "entrada"} · muda a cada minuto
                  </Text>
                </View>
              ) : null)}
          </View>
          {worker && (
            <Action
              light
              name="Adicionar ao calendário pessoal"
              run={() =>
                perform(async () => {
                  await Calendar.createEventInCalendarAsync({
                    title: shift.title,
                    location: shift.place,
                    startDate: new Date(shift.start),
                    endDate: new Date(shift.end),
                  });
                })
              }
            />
          )}
        </>
      )}
      {tab === "Chat" && (
        <View style={s.card}>
          <Text style={s.strong}>
            {worker ? "Empresa" : "Trabalhador"} · {shift.title}
          </Text>
          {!data.messages.length && (
            <Text style={s.copy}>Combina aqui o ponto de encontro.</Text>
          )}
          {data.messages.map((m, i) => (
            <View key={i} style={[s.bubble, m.role === data.role && s.mine]}>
              <Text style={s.copy}>
                {m.role} · {clock(m.time)}
              </Text>
              <Text style={s.strong}>{m.text}</Text>
            </View>
          ))}
          <TextInput
            style={s.field}
            placeholder="Escrever mensagem"
            accessibilityLabel="Mensagem"
            multiline
            maxLength={500}
            value={message}
            onChangeText={write}
          />
          <Action
            name="Enviar"
            run={() =>
              perform(async () => {
                if (message.trim()) {
                  await sync({ type: "chat", text: message });
                  write((v) => (v === message ? "" : v));
                }
              })
            }
          />
        </View>
      )}
      {tab === "Ofertas" && (
        <>
          <View style={s.card}>
            <Text style={s.strong}>
              {worker ? "Alertas de novos trabalhos" : "Nova oferta de teste"}
            </Text>
            {!worker && (
              <TextInput
                style={s.field}
                placeholder="Função"
                accessibilityLabel="Função"
                value={title}
                onChangeText={name}
                maxLength={80}
              />
            )}
            <TextInput
              style={s.field}
              placeholder={worker ? "Cidade (vazio para todas)" : "Cidade"}
              accessibilityLabel="Cidade"
              value={city}
              onChangeText={town}
              maxLength={50}
            />
            <TextInput
              style={s.field}
              placeholder={worker ? "Mínimo em €/h" : "Tarifa em €/h"}
              accessibilityLabel="Tarifa horária"
              value={rate}
              onChangeText={pay}
              keyboardType="decimal-pad"
            />
            {worker ? (
              <>
                <Text style={s.copy}>
                  O servidor guarda as preferências e o identificador push
                  durante a demonstração. Os avisos passam pelo serviço Expo.
                </Text>
                <Action
                  name="Ativar ou atualizar alertas"
                  run={() => perform(() => alerts(true))}
                />
                <Action
                  light
                  name="Desativar alertas"
                  run={() => perform(() => alerts(false))}
                />
              </>
            ) : (
              <Action
                name="Publicar oferta"
                run={() =>
                  perform(async () => {
                    await sync({
                      type: "offer",
                      title,
                      city,
                      rate: Number(rate.replace(",", ".")),
                    });
                    name("");
                  })
                }
              />
            )}
          </View>
          <Text style={s.h}>Todas as ofertas</Text>
          {!data.offers.length && (
            <Text style={s.copy}>Ainda não há novas ofertas nesta sessão.</Text>
          )}
          {data.offers.map((o) => (
            <View key={o.id} style={s.card}>
              <Text style={s.strong}>{o.title}</Text>
              <Text style={s.copy}>
                {o.city} · {o.rate} €/h
              </Text>
            </View>
          ))}
        </>
      )}
      {tab === "Perfil" && (
        <View style={s.card}>
          <Text style={s.strong}>Segurança do dispositivo</Text>
          <Text style={s.copy}>
            Usa Face ID ou impressão digital para proteger o acesso ao entrar e
            ao regressar à aplicação.
          </Text>
          <Action
            name={bio ? "Desativar biometria" : "Ativar biometria"}
            run={() =>
              perform(async () => {
                await identify();
                await Storage.mergeItem(
                  "turno-prefs",
                  JSON.stringify({ bio: !bio }),
                );
                enable(!bio);
              })
            }
          />
        </View>
      )}
    </ScrollView>
  );
}
class Failure extends Error {}
const s = StyleSheet.create({
  wrap: {
    padding: 18,
    gap: 18,
    paddingBottom: 64,
    maxWidth: 680,
    width: "100%",
    alignSelf: "center",
  },
  brand: {
    fontSize: 32,
    fontWeight: "900",
    letterSpacing: -1.6,
    color: "#1859df",
  },
  h: { fontSize: 26, fontWeight: "800", color: "#17243a" },
  strong: { fontSize: 17, fontWeight: "600", color: "#17243a" },
  copy: { fontSize: 15, lineHeight: 22, color: "#52627b" },
  row: {
    flexDirection: "row",
    gap: 6,
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
  },
  card: { backgroundColor: "white", borderRadius: 18, padding: 18, gap: 14 },
  hero: { backgroundColor: "#173766", padding: 22, borderRadius: 18, gap: 10 },
  tag: { fontWeight: "800", letterSpacing: 1.6, color: "#98e6cd" },
  white: { color: "white", fontSize: 16 },
  action: {
    backgroundColor: "#1859df",
    minHeight: 46,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 11,
    paddingVertical: 10,
    borderRadius: 12,
  },
  light: { backgroundColor: "#e4edff" },
  label: { fontSize: 15, fontWeight: "700", color: "white" },
  field: {
    padding: 13,
    borderWidth: 1,
    borderColor: "#b7c6de",
    borderRadius: 12,
    fontSize: 16,
    color: "#17243a",
    minHeight: 48,
  },
  bubble: {
    alignSelf: "flex-start",
    backgroundColor: "#f4f6fa",
    padding: 12,
    borderRadius: 14,
    maxWidth: "92%",
    gap: 4,
  },
  mine: { alignSelf: "flex-end", backgroundColor: "#e4edff" },
});
