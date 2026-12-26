import { navigation } from "@/config/navigation";
import { CrayonDrawing, Line, Shape, type DrawingProps } from "./crayon";
import { circle } from "./strokes";

// The objects on the CareerVault desk. Each section has one, and always the same
// one. Below this width, small details are left out because they would smudge.
const DETAIL_FROM = 100;

/** Career Vault: a box of certificates. */
export function ArchiveBox(props: DrawingProps) {
  const detailed = props.size >= DETAIL_FROM;
  return (
    <CrayonDrawing width={120} height={120} {...props}>
      <Shape points={[[25, 21], [66, 13], [74, 62], [32, 66]]} color="cream" seed={3} outline="clay" />
      {detailed && (
        <>
          <Line points={[[34, 31], [51, 28]]} color="clay" seed={4} />
          <Line points={[[36, 41], [50, 39]]} color="clay" seed={5} />
        </>
      )}
      <Shape points={[[51, 24], [98, 30], [91, 68], [46, 64]]} color="paper" seed={6} angle={12} outline="clay" />
      {detailed && <Line points={[[60, 36], [87, 39]]} color="ink" seed={7} />}
      <Line points={[[71, 55], [68, 66]]} color="brown" seed={8} width={5} />
      <Line points={[[76, 55], [80, 66]]} color="brown" seed={9} width={5} />
      <Shape points={circle(73, 50, 7.5, 10)} color="brown" seed={10} />
      <Shape points={[[15, 66], [105, 64], [98, 109], [22, 111]]} color="sage" seed={11} outline="sage-dark" />
      <Shape points={[[9, 55], [111, 53], [110, 68], [10, 70]]} color="sage-dark" seed={12} angle={-4} />
      <Shape points={[[44, 79], [77, 78], [78, 95], [45, 96]]} color="cream" seed={13} angle={8} />
      {detailed && <Line points={[[51, 87], [70, 86]]} color="brown" seed={14} />}
    </CrayonDrawing>
  );
}

/** Resume Studio: a resume and the pencil used to improve it. */
export function ResumeAndPencil(props: DrawingProps) {
  const detailed = props.size >= DETAIL_FROM;
  return (
    <CrayonDrawing width={120} height={120} {...props}>
      <Shape points={[[17, 13], [79, 8], [86, 105], [23, 110]]} color="paper" seed={21} angle={-62} outline="clay" />
      <Shape points={[[28, 23], [45, 21], [47, 41], [30, 43]]} color="sage-soft" seed={22} />
      <Line points={[[54, 26], [72, 24]]} color="ink" seed={23} width={4} />
      {detailed && <Line points={[[55, 36], [67, 35]]} color="clay" seed={24} />}
      {(detailed ? [54, 64, 74, 84, 94] : [56, 71, 86]).map((y, i) => (
        <Line
          key={y}
          points={[[31 + i * 0.7, y], [(i % 2 ? 62 : 73) + i, y - 3]]}
          color="clay"
          seed={25 + i}
          width={detailed ? 3 : 4.5}
        />
      ))}
      <Shape points={[[97, 27], [109, 35], [76, 86], [63, 78]]} color="brown" seed={31} angle={-57} />
      <Shape points={[[101, 20], [113, 28], [107, 38], [95, 30]]} color="sage" seed={32} angle={30} />
      <Shape points={[[63, 78], [76, 86], [61, 96]]} color="cream" seed={33} outline="clay" />
      <Line points={[[64, 91], [61, 96]]} color="ink" seed={34} width={4.5} />
    </CrayonDrawing>
  );
}

/** Job Description Analyzer: a magnifying glass over a job advert. */
export function MagnifyingGlass(props: DrawingProps) {
  const detailed = props.size >= DETAIL_FROM;
  return (
    <CrayonDrawing width={120} height={120} {...props}>
      <Shape points={[[12, 19], [75, 11], [83, 96], [19, 103]]} color="cream" seed={41} angle={-58} outline="clay" />
      <Line points={[[23, 31], [55, 27]]} color="ink" seed={42} width={5} />
      {(detailed ? [44, 55, 66, 77, 88] : [48, 65, 82]).map((y, i) => (
        <Line
          key={y}
          points={[[24 + i, y], [(i % 2 ? 58 : 68) + i, y - 5]]}
          color="clay"
          seed={43 + i}
          width={detailed ? 3 : 4.5}
        />
      ))}
      <Line points={[[90, 84], [109, 107]]} color="brown" seed={51} width={12} />
      <Shape points={circle(72, 64, 25, 52)} color="paper" seed={52} angle={-20} />
      {/* The same lines, larger, as they look through the lens. */}
      <Line points={[[57, 58], [86, 55]]} color="sage" seed={53} width={6} />
      <Line points={[[58, 72], [79, 70]]} color="sage-soft" seed={54} width={6} />
      <Line points={[...circle(72, 64, 26, 55), [98, 64]]} color="sage-dark" seed={55} width={7} />
    </CrayonDrawing>
  );
}

/** Application Tracker: a letter ready to be sent. */
export function Envelope(props: DrawingProps) {
  const detailed = props.size >= DETAIL_FROM;
  return (
    <CrayonDrawing width={120} height={120} {...props}>
      <Shape points={[[24, 14], [94, 10], [97, 74], [27, 76]]} color="paper" seed={61} angle={-60} outline="clay" />
      <Line points={[[36, 27], [62, 25]]} color="ink" seed={62} width={4} />
      {detailed && <Line points={[[37, 38], [82, 35]]} color="clay" seed={63} />}
      <Shape points={[[10, 46], [60, 81], [111, 43], [109, 105], [13, 108]]} color="clay" seed={64} outline="brown" />
      <Line points={[[13, 107], [48, 75]]} color="brown" seed={65} />
      <Line points={[[109, 104], [73, 74]]} color="brown" seed={66} />
      <Shape points={circle(60, 81, 9.5, 67)} color="sage" seed={67} outline="sage-dark" />
    </CrayonDrawing>
  );
}

/** Profile: a name badge. */
export function NameBadge(props: DrawingProps) {
  const detailed = props.size >= DETAIL_FROM;
  return (
    <CrayonDrawing width={120} height={120} {...props}>
      <Line points={[[45, 6], [58, 29]]} color="sage" seed={71} width={7} />
      <Line points={[[76, 5], [63, 29]]} color="sage-dark" seed={72} width={7} />
      <Shape points={[[25, 33], [93, 30], [97, 111], [28, 114]]} color="paper" seed={73} angle={-55} outline="clay" />
      <Shape points={[[25, 33], [93, 30], [94, 44], [26, 47]]} color="brown" seed={74} angle={-3} />
      <Shape points={[[51, 25], [70, 24], [71, 37], [52, 38]]} color="sage-dark" seed={75} />
      <Shape points={[[42, 86], [44, 77], [52, 72], [61, 71], [71, 72], [78, 76], [81, 85]]} color="sage-soft" seed={77} angle={-12} />
      <Shape points={circle(61, 60, 9.5, 76)} color="sage-soft" seed={76} angle={-30} />
      <Line points={[[43, 97], [80, 95]]} color="ink" seed={78} width={4.5} />
      {detailed && <Line points={[[50, 105], [75, 104]]} color="clay" seed={79} />}
    </CrayonDrawing>
  );
}

/** Login and passwords: a key with a paper label. Not part of any section. */
export function Key(props: DrawingProps) {
  return (
    <CrayonDrawing width={120} height={120} {...props}>
      <Shape points={[[16, 63], [30, 56], [49, 98], [21, 110], [9, 84]]} color="cream" seed={151} angle={-20} outline="clay" />
      <Line points={[[24, 84], [35, 79]]} color="ink" seed={152} width={4} />
      <Line points={[[28, 94], [37, 90]]} color="clay" seed={153} />
      <Line points={[[24, 66], [23, 49]]} color="brown" seed={154} width={2.6} />
      <Line points={[[60, 57], [103, 98]]} color="sage" seed={155} width={9} />
      <Line points={[[89, 85], [80, 95]]} color="sage" seed={156} width={8} />
      <Line points={[[101, 96], [92, 106]]} color="sage" seed={157} width={8} />
      <Line points={[...circle(45, 41, 21, 158), [66, 41]]} color="sage" seed={158} width={11} />
      <Line points={[[62, 60], [98, 95]]} color="sage-dark" seed={159} width={2.6} />
    </CrayonDrawing>
  );
}

/** Dashboard: the objects together on one desk. */
export function DeskStillLife(props: DrawingProps) {
  return (
    <CrayonDrawing width={340} height={200} {...props}>
      {/* Resume leaning at the back */}
      <Shape points={[[127, 29], [203, 18], [219, 178], [141, 182]]} color="paper" seed={101} angle={-62} outline="clay" />
      <Shape points={[[138, 42], [159, 39], [162, 64], [141, 67]]} color="sage-soft" seed={102} />
      <Line points={[[170, 43], [195, 39]]} color="ink" seed={103} width={5} />
      <Line points={[[171, 55], [188, 53]]} color="clay" seed={104} />
      {[82, 96, 110, 124, 138].map((y, i) => (
        <Line
          key={y}
          points={[[144 + i, y], [(i % 2 ? 184 : 199) + i, y - 5]]}
          color="clay"
          seed={105 + i}
          width={3.4}
        />
      ))}
      {/* Box of certificates */}
      <Shape points={[[34, 54], [104, 45], [112, 108], [40, 112]]} color="cream" seed={111} outline="clay" />
      <Line points={[[47, 68], [82, 64]]} color="clay" seed={112} />
      <Shape points={[[62, 66], [132, 73], [126, 116], [56, 112]]} color="paper" seed={113} angle={14} outline="clay" />
      <Line points={[[75, 80], [106, 83]]} color="ink" seed={114} width={3.6} />
      <Line points={[[112, 101], [109, 114]]} color="brown" seed={115} width={6} />
      <Line points={[[118, 101], [122, 113]]} color="brown" seed={116} width={6} />
      <Shape points={circle(115, 96, 8.5, 117)} color="brown" seed={117} />
      <Shape points={[[20, 113], [152, 110], [143, 183], [29, 185]]} color="sage" seed={118} outline="sage-dark" />
      <Shape points={[[12, 101], [160, 98], [159, 116], [13, 119]]} color="sage-dark" seed={119} angle={-3} />
      <Shape points={[[59, 132], [108, 130], [109, 153], [60, 155]]} color="cream" seed={120} angle={8} />
      <Line points={[[69, 143], [98, 142]]} color="brown" seed={121} width={3.4} />
      {/* Mug of pencils, standing on a notebook */}
      <Shape points={[[232, 171], [330, 169], [331, 184], [231, 186]]} color="brown" seed={131} angle={-3} />
      <Line points={[[236, 180], [326, 179]]} color="cream" seed={132} width={2.6} />
      <Shape points={[[249, 50], [259, 45], [276, 108], [264, 110]]} color="sage-soft" seed={133} angle={75} />
      <Line points={[[250, 45], [246, 34]]} color="ink" seed={134} width={5} />
      <Shape points={[[284, 41], [296, 42], [291, 108], [279, 107]]} color="brown" seed={135} angle={-84} />
      <Shape points={[[284, 41], [296, 42], [292, 25]]} color="cream" seed={136} outline="clay" />
      <Line points={[[304, 118], [322, 119], [324, 140], [303, 147]]} color="clay" seed={137} width={8} />
      <Shape points={[[245, 103], [306, 101], [300, 169], [252, 171]]} color="clay" seed={138} outline="brown" />
      <Line points={[[250, 121], [302, 119]]} color="cream" seed={139} width={6} />
      {/* Edge of the desk */}
      <Line points={[[5, 187], [120, 188], [230, 187], [336, 187]]} color="clay" seed={141} width={4.5} />
    </CrayonDrawing>
  );
}

/** The drawing of each section, found by the section's address. */
export const sectionDrawings: Record<
  string,
  React.ComponentType<DrawingProps> | undefined
> = {
  [navigation.careerVault.href]: ArchiveBox,
  [navigation.resumeStudio.href]: ResumeAndPencil,
  [navigation.jobDescriptionAnalyzer.href]: MagnifyingGlass,
  [navigation.applicationTracker.href]: Envelope,
  [navigation.profile.href]: NameBadge,
};
