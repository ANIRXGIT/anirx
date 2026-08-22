import { CinemaDirector } from "@/modes/CinemaDirector";
import { CineCursor } from "@/modes/CineCursor";
import { ProgressHairline } from "./ProgressHairline";
import { SceneArrival } from "./SceneArrival";
import { SceneArtifacts } from "./SceneArtifacts";
import { SceneCraft } from "./SceneCraft";
import { SceneIdentity } from "./SceneIdentity";
import { SceneMake } from "./SceneMake";
import { SceneSignature } from "./SceneSignature";
import { SceneVaultDoor } from "./SceneVaultDoor";
import { SceneWorlds } from "./SceneWorlds";

/**
 * The homepage — the rebuild. One continuous film:
 * CH·01 ARRIVAL        the name lands, the portrait stands in depth
 * CH·02 WHO'S ANI      the person, in short — dossier + ledger
 * CH·03 THE WORLDS     one room, seven real objects
 * CH·04 THINGS I MAKE  ASTRA / HOSTELMART / ANIRX as artifacts
 * CH·05 WHAT I DO      the range, not a pitch
 * CH·06 MAKE SOMETHING my world → your idea
 * CH·07 THE VAULT      the sealed doorway
 * CH·08 ANIRX          the end title
 */
export function HomeExperience() {
  return (
    <>
      <CinemaDirector />
      <CineCursor />
      <ProgressHairline />
      <SceneArrival />
      <SceneIdentity />
      <SceneWorlds />
      <SceneArtifacts />
      <SceneCraft />
      <SceneMake />
      <SceneVaultDoor />
      <SceneSignature />
    </>
  );
}
