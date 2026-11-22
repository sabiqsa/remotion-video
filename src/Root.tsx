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
import { BrandClosingPixel, PIXEL_CLOSING_SECONDS } from "./brand/BrandClosingPixel";
import { CharacterLineup } from "./brand/CharacterLineup";
import { ChannelBanner, ChannelWatermark, ProfilePicture } from "./brand/ChannelArt";
import { FaceSheet } from "./brand/FaceSheet";
import { WardrobeSheet } from "./brand/WardrobeSheet";
import { FPS, TOTAL_SECONDS } from "./KenapaNgantuk/script";

// Each <Composition> is an entry in the sidebar!

export const RemotionRoot: React.FC = () => {
  return (
    <>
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
          durationInFrames={PIXEL_CLOSING_SECONDS * 60}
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
