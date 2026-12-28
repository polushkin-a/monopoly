import React, { useEffect, useRef, useState } from "react";
import { Check, Copy, Download, Eye, FolderOpen, X } from "lucide-react";
import { art, Picture, Piece, price, Stepper } from "./Cards.jsx";
import { freePieces, maxPlayers } from "../shared/board.js";
import { edition as look, editions } from "../shared/editions.js";
import { alone, local, server } from "./link.js";

const people = (n) => n + (n > 1 && n < 5 ? " игрока" : " игроков");

function Figurines({ of, value, taken = [], onPick }) {
  return (
    <div className="figurines" role="group" aria-label="Фигурка">
      {look(of).pieces.map(({ name, color }, i) => (
        <button
          key={i}
          aria-label={name + (taken.includes(i) ? ", занята" : "")}
          title={name + (taken.includes(i) ? ", занята" : "")}
          aria-pressed={value === i}
          disabled={taken.includes(i)}
          style={{ "--pc": color }}
          onClick={() => onPick(i)}
        >
          <Piece id={i} of={of} />
        </button>
      ))}
    </div>
  );
}
// A taste of the edition: four of its drawings and the way to the whole board.
function Taste({ of, onPreview }) {
  const { cells } = look(of);
  return (
    <button type="button" className="taste" onClick={onPreview}>
      <span className="tasteArts">
        {[39, 24, 11, 5].map((i) => (
          <span key={i} style={art(cells[i])}>
            <Picture b={cells[i]} />
          </span>
        ))}
      </span>
      <span>
        <Eye size={18} /> Посмотреть поле
      </span>
    </button>
  );
}
function EditionSelect({ value, onChange, onPreview }) {
  return (
    <>
      <label>
        Поле
        <select value={value} onChange={(e) => onChange(e.target.value)}>
          {Object.entries(editions).map(([k, v]) => (
            <option key={k} value={k}>
              {v.name}
            </option>
          ))}
        </select>
      </label>
      <Taste of={value} onPreview={onPreview} />
    </>
  );
}
function Ticket({ b, title, children, onSubmit }) {
  return (
    <form
      className="ticket"
      style={art(b)}
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
    >
      <Picture b={b} />
      <div>
        <h2>{title}</h2>
        {children}
      </div>
    </form>
  );
}

export function download(save) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify(save)], { type: "application/json" }),
  );
  a.download = "city-estates-raund-" + save.game.round + ".json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
function Saves({ saves, connected, restore, onError }) {
  const picker = useRef(null);
  async function read(file) {
    try {
      if (file.size > 200000) throw Error();
      restore(JSON.parse(await file.text()));
    } catch {
      onError("Это не файл партии City Estates");
    }
  }
  return (
    <section className="tables" aria-label="Прошлые партии">
      <h2>Прошлые партии</h2>
      {saves.length ? (
        <ul>
          {saves.map((s) => (
            <li key={s.id}>
              <span className="crowd">
                {s.game.players.map((p) => (
                  <Piece key={p.id} id={p.piece} of={s.game.edition} />
                ))}
              </span>
              <span>
                <b>Раунд {s.game.round}</b>
                <small>
                  {new Date(s.saved).toLocaleString("ru", {
                    day: "numeric",
                    month: "long",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </small>
              </span>
              <button
                className="circle"
                aria-label={"Скачать файл партии, раунд " + s.game.round}
                title="Скачать файл партии"
                onClick={() => download(s)}
              >
                <Download size={18} />
              </button>
              <button
                disabled={
                  !connected && !(server && alone({ type: "restore", save: s }))
                }
                onClick={() => restore(s)}
              >
                Продолжить
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p>
          Партии, которые вы ведёте, сохраняются в этом браузере после каждого
          хода и появляются здесь.
        </p>
      )}
      <div>
        <button disabled={!connected} onClick={() => picker.current.click()}>
          <FolderOpen size={18} /> Открыть файл партии
        </button>
        <input
          ref={picker}
          type="file"
          accept=".json,application/json"
          hidden
          onChange={(e) => {
            const [file] = e.target.files;
            e.target.value = "";
            if (file) read(file);
          }}
        />
      </div>
    </section>
  );
}

export function Home({
  connected,
  tables,
  mine = [],
  saves = [],
  onError,
  profile,
  setProfile,
  invite,
  send,
  edition,
  setEdition,
  onPreview,
}) {
  const [bots, setBots] = useState(3),
    [open, setOpen] = useState(false),
    [code, setCode] = useState(invite ?? "");
  const { name, piece } = profile,
    { cells, pieces } = look(edition);
  const hello = { name: name.trim(), piece };
  const join = (code) => send({ type: "join", code, ...hello });
  return (
    <div className="lobby home">
      <section className="hero">
        <h1>Кем вы сыграете?</h1>
        <Figurines
          of={edition}
          value={piece}
          onPick={(piece) => setProfile({ ...profile, piece })}
        />
        <label className="nameplate" style={{ "--pc": pieces[piece]?.color }}>
          Ваше имя
          <input
            value={name}
            placeholder="Игрок"
            maxLength={20}
            autoComplete="nickname"
            onChange={(e) => setProfile({ ...profile, name: e.target.value })}
          />
        </label>
        {!connected && (
          <p role="status">
            {server
              ? "Сервер для игры с друзьями просыпается, это займёт около минуты. С ботами можно играть уже сейчас."
              : "Подключение к серверу…"}
          </p>
        )}
      </section>
      {mine.map((t) => (
        <section className="invited" key={t.code}>
          <div>
            <h2>
              {t.playing
                ? "Ваша партия ещё идёт"
                : "Вас ждут за столом " + t.code}
            </h2>
            <p>
              {t.playing
                ? "Ваше место за столом " + t.code + " свободно."
                : "Стол ведёт " + t.host + ". Ваше место сохранено."}
            </p>
          </div>
          <button
            className="primary big"
            disabled={!connected}
            onClick={() => join(t.code)}
          >
            Вернуться за стол
          </button>
        </section>
      ))}
      {invite && !mine.some((t) => t.code === invite) && (
        <section className="invited">
          <div>
            <h2>Вас зовут за стол {invite}</h2>
            <p>Выберите фигурку, впишите имя и садитесь.</p>
          </div>
          <button
            className="primary big"
            disabled={!connected}
            onClick={() => join(invite)}
          >
            Сесть за стол
          </button>
        </section>
      )}
      <section className="tickets">
        <Ticket
          b={cells[20]}
          title="Сыграть с ботами"
          onSubmit={() =>
            send({ type: "create", demo: true, bots, edition, ...hello })
          }
        >
          <div className="field">
            Соперников
            <Stepper
              label="Число ботов"
              value={bots}
              min={1}
              max={maxPlayers - 1}
              onChange={setBots}
            />
          </div>
          {local && (
            <EditionSelect
              value={edition}
              onChange={setEdition}
              onPreview={onPreview}
            />
          )}
          <button className="primary" disabled={!connected && !server}>
            Начать сразу
          </button>
        </Ticket>
        {!local && (
          <>
            <Ticket
              b={cells[39]}
              title="Собрать свой стол"
              onSubmit={() => send({ type: "create", edition, open, ...hello })}
            >
              <EditionSelect
                value={edition}
                onChange={setEdition}
                onPreview={onPreview}
              />
              <label className="tick">
                <input
                  type="checkbox"
                  checked={open}
                  onChange={(e) => setOpen(e.target.checked)}
                />
                Стол виден всем
              </label>
              <button className="primary" disabled={!connected}>
                Создать стол
              </button>
            </Ticket>
            <Ticket
              b={cells[2]}
              title="Прийти к друзьям"
              onSubmit={() => join(code)}
            >
              <label>
                Код стола
                <input
                  className="codeInput"
                  inputMode="numeric"
                  autoComplete="off"
                  placeholder="000000"
                  value={code}
                  onChange={(e) =>
                    setCode(e.target.value.replace(/\D/g, "").slice(0, 6))
                  }
                />
              </label>
              <button
                className="primary"
                disabled={!connected || code.length !== 6}
              >
                Войти
              </button>
            </Ticket>
          </>
        )}
      </section>
      <Saves
        saves={saves}
        connected={connected}
        restore={(save) => send({ type: "restore", save, ...hello })}
        onError={onError}
      />
      {local ? (
        <p>
          Здесь можно играть с ботами: партия идёт прямо в вашем браузере. Чтобы
          собрать друзей за одним столом, нужна версия игры с сервером.
        </p>
      ) : (
        <section className="tables" aria-label="Открытые столы">
          <h2>Открытые столы</h2>
          {tables.length ? (
            <ul>
              {tables.map((t) => {
                const seated = t.pieces.length;
                return (
                  <li key={t.code}>
                    <span className="crowd">
                      {t.pieces.map((p) => (
                        <Piece key={p} id={p} of={t.edition} />
                      ))}
                    </span>
                    <span>
                      <b>{t.host} ждёт игроков</b>
                      <small>
                        {look(t.edition).name}, мест свободно:{" "}
                        {maxPlayers - seated}
                      </small>
                    </span>
                    <button disabled={!connected} onClick={() => join(t.code)}>
                      Сесть
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p>
              Сейчас никто не ждёт игроков. Создайте стол и отметьте «Стол виден
              всем», он появится здесь.
            </p>
          )}
        </section>
      )}
    </div>
  );
}

function Invite({ state }) {
  const [copied, setCopied] = useState(false),
    field = useRef(null);
  // The site may live in a folder, as on GitHub Pages.
  const page = state.address
    ? state.address + "/"
    : typeof location === "undefined"
      ? ""
      : location.origin + location.pathname;
  const link = page + "?room=" + state.code;
  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 2200);
    return () => clearTimeout(t);
  }, [copied]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
    } catch {
      // The clipboard needs https or localhost: leave the link selected instead.
      field.current.select();
      setCopied(document.execCommand("copy"));
    }
  }
  return (
    <section className="invite">
      <h2>
        Код стола <b>{state.code}</b>
      </h2>
      <label>
        Ссылка для друзей
        <span className="copyRow">
          <input
            ref={field}
            readOnly
            value={link}
            onFocus={(e) => e.target.select()}
          />
          <button onClick={copy}>
            {copied ? <Check size={18} /> : <Copy size={18} />}
            {copied ? "Скопировано" : "Скопировать"}
          </button>
        </span>
      </label>
      {state.address && (
        <small>Ссылка откроется у тех, кто в одной сети с вами.</small>
      )}
    </section>
  );
}
// A place of a saved game: whose it was and who is going to play it now.
function SavedSeat({ state, i, person, mine, send }) {
  const was = state.saved.players[i],
    lost = was.bankrupt,
    here = state.people.flatMap((p, id) => (p.online ? [{ ...p, id }] : []));
  return (
    <>
      <small>
        {lost ? "Банкрот" : price(was.cash) + " монет, участков: " + was.lots}
      </small>
      {mine && !lost ? (
        <select
          aria-label={"Кто играет за место «" + was.name + "»"}
          value={person.online ? i : ""}
          onChange={(e) =>
            send({ type: "seat", from: Number(e.target.value), to: i })
          }
        >
          {!person.online && <option value="">Ждём игрока</option>}
          {here.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      ) : (
        person.online &&
        person.name !== was.name && <small>Играет {person.name}</small>
      )}
      {!mine && !lost && !person.online && (
        <button onClick={() => send({ type: "seat", from: state.seat, to: i })}>
          Сесть сюда
        </button>
      )}
    </>
  );
}
export function Room({ state, connected, send, onLeave, onPreview }) {
  const seated = state.people.filter(Boolean),
    bots = state.bots ?? 0,
    host = state.host ?? 0,
    mine = state.seat === host,
    me = seated[state.seat],
    { bots: botNames, pieces, name: field } = look(state.edition);
  const taken = seated.map((p) => p.piece),
    spare = freePieces(taken),
    total = seated.length + bots;
  const old = state.saved,
    waiting = seated.filter(
      (p, i) => i !== host && !p.ready && (p.online || !old),
    ),
    absent = old
      ? old.players.filter(
          (p, i) => seated[i] && !seated[i].online && !p.bankrupt,
        )
      : [];
  const setBots = (count) => send({ type: "bots", count });
  const reason =
    total < 2
      ? "Нужен хотя бы один соперник: позовите друга или добавьте бота."
      : waiting.length
        ? "Ещё не готовы: " + waiting.map((p) => p.name).join(", ") + "."
        : absent.length
          ? "Ещё не пришли: " +
            absent.map((p) => p.name).join(", ") +
            ". Если начать сейчас, за них сыграют боты, пока они не вернутся."
          : "Все готовы, за столом " + people(total) + ".";
  return (
    <div className="lobby room">
      <section className="chairs">
        <h1>
          {old
            ? "Прошлая партия, раунд " + old.round
            : mine
              ? "Ваш стол"
              : "Вы за столом"}
        </h1>
        {old && (
          <p>
            {mine
              ? "Кого стол узнал, тот уже на своём месте. Остальных рассадите сами: выберите под местом, кто за него играет."
              : "Если стол вас не узнал, займите свободное место или попросите хозяина вас пересадить."}
          </p>
        )}
        <ul className="seats">
          {Array.from({ length: old ? total : maxPlayers }, (_, i) => {
            const person = seated[i],
              bot = !person && i < total,
              piece = person ? person.piece : spare[i - seated.length];
            if (!person && !bot)
              return (
                <li key={i} className="free">
                  <b>Свободно</b>
                  {mine && i === total && (
                    <button onClick={() => setBots(bots + 1)}>
                      Добавить бота
                    </button>
                  )}
                </li>
              );
            const ready = bot || person.ready || (i === host && person.online);
            return (
              <li
                key={i}
                className={i === state.seat ? "you" : ""}
                style={{ "--pc": pieces[piece]?.color }}
              >
                <Piece id={piece} of={state.edition} />
                <b>
                  {old?.players[i].name ??
                    (bot ? botNames[i - seated.length] : person.name)}
                </b>
                <small className={ready ? "ready" : ""}>
                  {bot
                    ? "Бот"
                    : !person.online
                      ? old
                        ? "Место свободно"
                        : "Нет связи"
                      : i === host
                        ? "Хозяин стола"
                        : ready
                          ? "Готов к игре"
                          : old
                            ? "Ещё не готов"
                            : "Выбирает фигурку"}
                </small>
                {old && !bot && (
                  <SavedSeat {...{ state, i, person, mine, send }} />
                )}
                {mine &&
                  (bot
                    ? !old && i === total - 1
                    : i !== host && (person.online || !old)) && (
                    <button
                      className="circle"
                      aria-label={
                        bot ? "Убрать бота" : "Освободить место: " + person.name
                      }
                      title={bot ? "Убрать бота" : "Освободить место"}
                      onClick={() =>
                        bot
                          ? setBots(bots - 1)
                          : send({ type: "kick", seat: i })
                      }
                    >
                      <X size={18} strokeWidth={3} />
                    </button>
                  )}
              </li>
            );
          })}
        </ul>
        {!old && (
          <div className="myPiece">
            <h2>Ваша фигурка</h2>
            <Figurines
              of={state.edition}
              value={me?.piece}
              taken={taken.filter((p) => p !== me?.piece)}
              onPick={(piece) => send({ type: "piece", piece })}
            />
          </div>
        )}
      </section>
      <aside className="roomSide">
        {!state.solo && <Invite state={state} />}
        <section className="setup">
          {mine ? (
            <>
              <EditionSelect
                value={state.edition}
                onChange={(edition) => send({ type: "edition", edition })}
                onPreview={onPreview}
              />
              {!old && !state.solo && (
                <label className="tick">
                  <input
                    type="checkbox"
                    checked={!!state.open}
                    onChange={(e) =>
                      send({ type: "open", open: e.target.checked })
                    }
                  />
                  Стол виден всем
                </label>
              )}
            </>
          ) : (
            <>
              <p>
                Поле: <b>{field}</b>
              </p>
              <Taste of={state.edition} onPreview={onPreview} />
            </>
          )}
        </section>
        <div className="go">
          <p role="status">
            {mine
              ? reason
              : me?.ready
                ? "Ждём, когда хозяин начнёт игру."
                : "Нажмите, когда будете готовы."}
          </p>
          {mine ? (
            <button
              className="primary big"
              disabled={!connected || total < 2 || waiting.length > 0}
              onClick={() => send({ type: "start" })}
            >
              {old ? "Продолжить партию" : "Начать игру"}
            </button>
          ) : (
            <button
              className={me?.ready ? "big" : "primary big"}
              disabled={!connected}
              onClick={() => send({ type: "ready", ready: !me?.ready })}
            >
              {me?.ready ? "Ещё не готов" : "Готов к игре"}
            </button>
          )}
          <button
            onClick={onLeave}
            title={mine ? "Стол исчезнет у всех, кто за ним сидит" : undefined}
          >
            {mine ? "Закрыть стол" : "Встать из-за стола"}
          </button>
        </div>
      </aside>
    </div>
  );
}
