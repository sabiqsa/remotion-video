import { DEFAULT_CTA } from "./brand/BrandClosingPixel";
import { IstanaTubuh } from "./IstanaTubuh";
import { GugupMules } from "./GugupMules";
import { TOTAL_SECONDS as GM_TOTAL } from "./GugupMules/script";
import { PilekHambar } from "./PilekHambar";
import { TOTAL_SECONDS as PH_TOTAL } from "./PilekHambar/script";
import { TOTAL_SECONDS as IT_TOTAL } from "./IstanaTubuh/script";
import { Composition, Folder, Still } from "remotion";
import { HelloWorld } from "./HelloWorld";
import { Logo } from "./HelloWorld/Logo";
import { Title } from "./HelloWorld/Title";
import { KenapaNgantuk } from "./KenapaNgantuk";
import { HujanSore } from "./HujanSore";
import { FPS as HS_FPS, TOTAL_SECONDS as HS_TOTAL } from "./HujanSore/script";
import { MataKedutan } from "./MataKedutan";
import { FPS as MK_FPS, TOTAL_SECONDS as MK_TOTAL } from "./MataKedutan/script";
import { HoaksViral } from "./HoaksViral";
import { FPS as HV_FPS, TOTAL_SECONDS as HV_TOTAL } from "./HoaksViral/script";
import { GigitKuku } from "./GigitKuku";
import { FPS as GK_FPS, TOTAL_SECONDS as GK_TOTAL } from "./GigitKuku/script";
import { NiupMakanan } from "./NiupMakanan";
import { Inflasi } from "./Inflasi";
import { FPS as IF_FPS, TOTAL_SECONDS as IF_TOTAL } from "./Inflasi/script";
import { HpGelap } from "./HpGelap";
import { FPS as HG_FPS, TOTAL_SECONDS as HG_TOTAL } from "./HpGelap/script";
import { UpilAsin } from "./UpilAsin";
import { FPS as UA_FPS, TOTAL_SECONDS as UA_TOTAL } from "./UpilAsin/script";
import { KenapaStres } from "./KenapaStres";
import { Kesemutan } from "./Kesemutan";
import { JariKeriput } from "./JariKeriput";
import { SuaraRekaman } from "./SuaraRekaman";
import { Cegukan } from "./Cegukan";
import { FPS as CG_FPS, TOTAL_SECONDS as CG_TOTAL } from "./Cegukan/script";
import { KentutBau } from "./KentutBau";
import { FPS as KB_FPS, TOTAL_SECONDS as KB_TOTAL } from "./KentutBau/script";
import { BawangNangis } from "./BawangNangis";
import { FPS as BN_FPS, TOTAL_SECONDS as BN_TOTAL } from "./BawangNangis/script";
import { Nyamuk } from "./Nyamuk";
import { FPS as NY_FPS, TOTAL_SECONDS as NY_TOTAL } from "./Nyamuk/script";
import { PerutBunyi } from "./PerutBunyi";
import { FPS as PB_FPS, TOTAL_SECONDS as PB_TOTAL } from "./PerutBunyi/script";
import { EsKrim } from "./EsKrim";
import { FPS as EK_FPS, TOTAL_SECONDS as EK_TOTAL } from "./EsKrim/script";
import { Menguap } from "./Menguap";
import { MerindingLagu } from "./MerindingLagu";
import { PedasNagih } from "./PedasNagih";
import { FPS as PN_FPS, TOTAL_SECONDS as PN_TOTAL } from "./PedasNagih/script";
import { BersinMatahari } from "./BersinMatahari";
import { FPS as BM_FPS, TOTAL_SECONDS as BM_TOTAL } from "./BersinMatahari/script";
import { DES_WEEK_1 } from "./desWeek1";
import { plainFrames, plainOf } from "./brand/short/plain";
import { LaguNempel } from "./LaguNempel";
import { FPS as LN_FPS, TOTAL_SECONDS as LN_TOTAL } from "./LaguNempel/script";
import { FPS as ML_FPS, TOTAL_SECONDS as ML_TOTAL } from "./MerindingLagu/script";
import { FPS as MG_FPS, TOTAL_SECONDS as MG_TOTAL } from "./Menguap/script";
import { LupaPintu } from "./LupaPintu";
import { FPS as LP_FPS, TOTAL_SECONDS as LP_TOTAL } from "./LupaPintu/script";
import { FPS as SR_FPS, TOTAL_SECONDS as SR_TOTAL } from "./SuaraRekaman/script";
import { FPS as JK_FPS, TOTAL_SECONDS as JK_TOTAL } from "./JariKeriput/script";
import { FPS as KSM_FPS, TOTAL_SECONDS as KSM_TOTAL } from "./Kesemutan/script";
import { FPS as KS_FPS, TOTAL_SECONDS as KS_TOTAL } from "./KenapaStres/script";
import { LaparMarah } from "./LaparMarah";
import { FPS as LM_FPS, TOTAL_SECONDS as LM_TOTAL } from "./LaparMarah/script";
import { FPS as NM_FPS, TOTAL_SECONDS as NM_TOTAL } from "./NiupMakanan/script";
import { KopiNgantuk } from "./KopiNgantuk";
import { FPS as KN_FPS, TOTAL_SECONDS as KN_TOTAL } from "./KopiNgantuk/script";
import { MasukAngin } from "./MasukAngin";
import { FPS as MA_FPS, TOTAL_SECONDS as MA_TOTAL } from "./MasukAngin/script";
import { BrandClosing, BRAND_CLOSING_SECONDS } from "./brand/BrandClosing";
import { BrandClosingPixel, PIXEL_CLOSING_SHORT_SECONDS } from "./brand/BrandClosingPixel";
import { CharacterLineup } from "./brand/CharacterLineup";
import { ChannelBanner, ChannelWatermark, ProfilePicture } from "./brand/ChannelArt";
import { FaceSheet } from "./brand/FaceSheet";
import { WardrobeSheet } from "./brand/WardrobeSheet";
import { FPS, TOTAL_SECONDS } from "./KenapaNgantuk/script";

// Each <Composition> is an entry in the sidebar!

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Folder name="Nov-Week-3-2026">
        <Composition
          id="KenapaNgantuk"
          component={KenapaNgantuk}
          durationInFrames={Math.round(TOTAL_SECONDS * FPS)}
          fps={FPS}
          width={1080}
          height={1920}
        />
        <Composition
          id="MasukAngin"
          component={MasukAngin}
          durationInFrames={Math.round(MA_TOTAL * MA_FPS)}
          fps={MA_FPS}
          width={1080}
          height={1920}
        />
        <Composition
          id="KopiNgantuk"
          component={KopiNgantuk}
          durationInFrames={Math.round(KN_TOTAL * KN_FPS)}
          fps={KN_FPS}
          width={1080}
          height={1920}
        />
        <Composition
          id="HujanSore"
          component={HujanSore}
          durationInFrames={Math.round(HS_TOTAL * HS_FPS)}
          fps={HS_FPS}
          width={1080}
          height={1920}
        />
        <Composition
          id="MataKedutan"
          component={MataKedutan}
          durationInFrames={Math.round(MK_TOTAL * MK_FPS)}
          fps={MK_FPS}
          width={1080}
          height={1920}
        />
        <Composition
          id="HoaksViral"
          component={HoaksViral}
          durationInFrames={Math.round(HV_TOTAL * HV_FPS)}
          fps={HV_FPS}
          width={1080}
          height={1920}
        />
        <Composition
          id="GigitKuku"
          component={GigitKuku}
          durationInFrames={Math.round(GK_TOTAL * GK_FPS)}
          fps={GK_FPS}
          width={1080}
          height={1920}
        />
        <Composition
          id="NiupMakanan"
          component={NiupMakanan}
          durationInFrames={Math.round(NM_TOTAL * NM_FPS)}
          fps={NM_FPS}
          width={1080}
          height={1920}
        />
        <Composition
          id="LaparMarah"
          component={LaparMarah}
          durationInFrames={Math.round(LM_TOTAL * LM_FPS)}
          fps={LM_FPS}
          width={1080}
          height={1920}
        />
        <Composition
          id="Inflasi"
          component={Inflasi}
          durationInFrames={Math.round(IF_TOTAL * IF_FPS)}
          fps={IF_FPS}
          width={1080}
          height={1920}
        />
        <Composition
          id="HpGelap"
          component={HpGelap}
          durationInFrames={Math.round(HG_TOTAL * HG_FPS)}
          fps={HG_FPS}
          width={1080}
          height={1920}
        />
        <Composition
          id="UpilAsin"
          component={UpilAsin}
          durationInFrames={Math.round(UA_TOTAL * UA_FPS)}
          fps={UA_FPS}
          width={1080}
          height={1920}
        />
        <Composition
          id="KenapaStres"
          component={KenapaStres}
          durationInFrames={Math.round(KS_TOTAL * KS_FPS)}
          fps={KS_FPS}
          width={1080}
          height={1920}
        />
        <Composition
          id="Kesemutan"
          component={Kesemutan}
          durationInFrames={Math.round(KSM_TOTAL * KSM_FPS)}
          fps={KSM_FPS}
          width={1080}
          height={1920}
        />
      </Folder>
      <Folder name="Nov-Week-4-2026">
        <Composition
          id="JariKeriput"
          component={JariKeriput}
          durationInFrames={Math.round(JK_TOTAL * JK_FPS)}
          fps={JK_FPS}
          width={1080}
          height={1920}
        />
        <Composition
          id="SuaraRekaman"
          component={SuaraRekaman}
          durationInFrames={Math.round(SR_TOTAL * SR_FPS)}
          fps={SR_FPS}
          width={1080}
          height={1920}
        />
        <Composition
          id="Cegukan"
          component={Cegukan}
          durationInFrames={Math.round(CG_TOTAL * CG_FPS)}
          fps={CG_FPS}
          width={1080}
          height={1920}
        />
        <Composition
          id="KentutBau"
          component={KentutBau}
          durationInFrames={Math.round(KB_TOTAL * KB_FPS)}
          fps={KB_FPS}
          width={1080}
          height={1920}
        />
        <Composition
          id="BawangNangis"
          component={BawangNangis}
          durationInFrames={Math.round(BN_TOTAL * BN_FPS)}
          fps={BN_FPS}
          width={1080}
          height={1920}
        />
        <Composition
          id="Nyamuk"
          component={Nyamuk}
          durationInFrames={Math.round(NY_TOTAL * NY_FPS)}
          fps={NY_FPS}
          width={1080}
          height={1920}
        />
        <Composition
          id="PerutBunyi"
          component={PerutBunyi}
          durationInFrames={Math.round(PB_TOTAL * PB_FPS)}
          fps={PB_FPS}
          width={1080}
          height={1920}
        />
        <Composition
          id="EsKrim"
          component={EsKrim}
          defaultProps={{ cta: DEFAULT_CTA }}
          durationInFrames={Math.round(EK_TOTAL * EK_FPS)}
          fps={EK_FPS}
          width={1080}
          height={1920}
        />
        <Composition
          id="Menguap"
          component={Menguap}
          defaultProps={{ cta: DEFAULT_CTA }}
          durationInFrames={Math.round(MG_TOTAL * MG_FPS)}
          fps={MG_FPS}
          width={1080}
          height={1920}
        />
        <Composition
          id="LupaPintu"
          component={LupaPintu}
          defaultProps={{ cta: DEFAULT_CTA }}
          durationInFrames={Math.round(LP_TOTAL * LP_FPS)}
          fps={LP_FPS}
          width={1080}
          height={1920}
        />
        <Composition
          id="MerindingLagu"
          component={MerindingLagu}
          defaultProps={{ cta: DEFAULT_CTA }}
          durationInFrames={Math.round(ML_TOTAL * ML_FPS)}
          fps={ML_FPS}
          width={1080}
          height={1920}
        />
        <Composition
          id="PedasNagih"
          component={PedasNagih}
          defaultProps={{ cta: DEFAULT_CTA }}
          durationInFrames={Math.round(PN_TOTAL * PN_FPS)}
          fps={PN_FPS}
          width={1080}
          height={1920}
        />
        <Composition
          id="BersinMatahari"
          component={BersinMatahari}
          defaultProps={{ cta: DEFAULT_CTA }}
          durationInFrames={Math.round(BM_TOTAL * BM_FPS)}
          fps={BM_FPS}
          width={1080}
          height={1920}
        />
        <Composition
          id="LaguNempel"
          component={LaguNempel}
          defaultProps={{ cta: DEFAULT_CTA }}
          durationInFrames={Math.round(LN_TOTAL * LN_FPS)}
          fps={LN_FPS}
          width={1080}
          height={1920}
        />
      </Folder>
      <Folder name="Special-Week">
        <Composition
          id="IstanaTubuh"
          component={IstanaTubuh}
          defaultProps={{ cta: DEFAULT_CTA }}
          durationInFrames={Math.round(IT_TOTAL * 60)}
          fps={60}
          width={1080}
          height={1920}
        />
      </Folder>
      <Folder name="Des-Week-2-2026">
        <Composition
          id="GugupMules"
          component={GugupMules}
          defaultProps={{ cta: DEFAULT_CTA }}
          durationInFrames={Math.round(GM_TOTAL * 60)}
          fps={60}
          width={1080}
          height={1920}
        />
        <Composition
          id="PilekHambar"
          component={PilekHambar}
          defaultProps={{ cta: DEFAULT_CTA }}
          durationInFrames={Math.round(PH_TOTAL * 60)}
          fps={60}
          width={1080}
          height={1920}
        />
      </Folder>
      <Folder name="Des-Week-1-2026">
        {DES_WEEK_1.map((v) => (
          <Composition
            key={v.id}
            id={v.id}
            component={v.component}
            defaultProps={{ cta: DEFAULT_CTA }}
            durationInFrames={Math.round(v.total * 60)}
            fps={60}
            width={1080}
            height={1920}
          />
        ))}
      </Folder>
      <Folder name="Uji-Format-Lama">
        {DES_WEEK_1.map((v) => (
          <Composition
            key={v.id}
            id={`${v.id}-Polos`}
            component={plainOf(v.component, v.scenes, v.total)}
            defaultProps={{ cta: DEFAULT_CTA }}
            durationInFrames={plainFrames(v.scenes, v.total)}
            fps={60}
            width={1080}
            height={1920}
          />
        ))}
      </Folder>
      <Folder name="Brand">
        <Composition
          id="BrandClosing"
          component={BrandClosing}
          durationInFrames={BRAND_CLOSING_SECONDS * 60}
          fps={60}
          width={1080}
          height={1920}
          defaultProps={{}}
        />
        <Composition
          id="BrandClosingPixel"
          component={BrandClosingPixel}
          durationInFrames={Math.round(PIXEL_CLOSING_SHORT_SECONDS * 60)}
          fps={60}
          width={1080}
          height={1920}
          defaultProps={{}}
        />
        <Still id="FaceSheet" component={FaceSheet} width={1600} height={900} />
        <Still id="WardrobeSheet" component={WardrobeSheet} width={2400} height={1800} />
        <Composition
          id="CharacterLineup"
          component={CharacterLineup}
          durationInFrames={240}
          fps={60}
          width={1920}
          height={1080}
          defaultProps={{}}
        />
      </Folder>
      <Folder name="YouTube">
        <Still id="ChannelBanner" component={ChannelBanner} width={2560} height={1440} defaultProps={{ showGuides: false, variant: "clean" as const }} />
        <Still id="ProfilePicture" component={ProfilePicture} width={800} height={800} />
        <Still id="ChannelWatermark" component={ChannelWatermark} width={150} height={150} />
      </Folder>
      <Folder name="Elements">
        <Composition
          id="Logo"
          component={Logo}
          durationInFrames={150}
          fps={30}
          width={1920}
          height={1080}
          defaultProps={{
            logoColor1: "#91EAE4",
            logoColor2: "#86A8E7",
          }}
        />
        <Composition
          id="Title"
          component={Title}
          durationInFrames={115}
          fps={30}
          width={1920}
          height={1080}
          defaultProps={{
            titleText: "Welcome to Remotion",
            titleColor: "#000000",
          }}
        />
      </Folder>
      <Composition
        // You can take the "id" to render a video:
        // bunx remotion render HelloWorld
        id="HelloWorld"
        component={HelloWorld}
        durationInFrames={150}
        fps={30}
        width={1920}
        height={1080}
        // You can override these props for each render:
        // https://www.remotion.dev/docs/parametrized-rendering
        defaultProps={{
          titleText: "Welcome to Remotion",
          titleColor: "#000000",
        }}
      />

    </>
  );
};
