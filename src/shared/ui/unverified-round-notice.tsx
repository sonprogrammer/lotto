type UnverifiedRoundNoticeProps = { latestRound: number };

export function UnverifiedRoundNotice({
  latestRound,
}: UnverifiedRoundNoticeProps) {
  return (
    <p
      role="status"
      className="mb-3 rounded-2xl bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-900"
    >
      동행복권에 연결하지 못해 최신 회차를 확인하지 못했어요. 저장된{" "}
      {latestRound}회까지의 자료를 사용했어요.
    </p>
  );
}
